import { Firestore, FieldValue, type Timestamp } from "@google-cloud/firestore";
import { env } from "@/lib/env";
import type {
  Dossier,
  MeetingBrief,
  ReplyAnalysis,
  CadencePlan,
} from "@/lib/schemas";

let _db: Firestore | null = null;

function db(): Firestore {
  if (_db) return _db;
  _db = new Firestore({
    projectId: env.GCP_PROJECT_ID,
    // In Cloud Run, ADC uses the runtime service account; locally, GOOGLE_APPLICATION_CREDENTIALS.
  });
  return _db;
}

// ──────────────────────────────────────────────────────────────────────────
// User repository — encrypted refresh tokens, prefs
// ──────────────────────────────────────────────────────────────────────────
export interface UserDoc {
  email: string;
  name: string | null;
  image: string | null;
  encryptedRefreshToken: string | null;
  scopes: string[];
  createdAt: FirebaseFirestore.Timestamp | FieldValue;
  updatedAt: FirebaseFirestore.Timestamp | FieldValue;
  prefs?: {
    minutesBeforeMeeting?: number;
    digestEnabled?: boolean;
    digestTimeUtc?: string; // "HH:mm"
  };
}

export const users = {
  async upsert(email: string, partial: Partial<UserDoc>): Promise<void> {
    const ref = db().collection("users").doc(emailToId(email));
    await ref.set(
      {
        email,
        ...partial,
        updatedAt: FieldValue.serverTimestamp(),
        createdAt: partial.createdAt ?? FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  },

  async get(email: string): Promise<UserDoc | null> {
    const snap = await db().collection("users").doc(emailToId(email)).get();
    return snap.exists ? (snap.data() as UserDoc) : null;
  },

  async listAll(): Promise<UserDoc[]> {
    const snap = await db().collection("users").get();
    return snap.docs.map((d) => d.data() as UserDoc);
  },
};

// ──────────────────────────────────────────────────────────────────────────
// Dossier cache (keyed by domain or LinkedIn slug, 7-day TTL)
// ──────────────────────────────────────────────────────────────────────────
export const dossiers = {
  async get(key: string): Promise<Dossier | null> {
    const snap = await db().collection("dossiers").doc(safeKey(key)).get();
    if (!snap.exists) return null;
    const data = snap.data();
    if (!data) return null;
    const ageMs = Date.now() - (data.cachedAt as Timestamp).toMillis();
    if (ageMs > 7 * 24 * 60 * 60 * 1000) return null;
    return data.dossier as Dossier;
  },
  async set(key: string, dossier: Dossier): Promise<void> {
    await db()
      .collection("dossiers")
      .doc(safeKey(key))
      .set({ dossier, cachedAt: FieldValue.serverTimestamp() });
  },
};

// ──────────────────────────────────────────────────────────────────────────
// Briefs (keyed by Calendar event id, scoped per user)
// ──────────────────────────────────────────────────────────────────────────
export const briefs = {
  async get(userEmail: string, eventId: string): Promise<MeetingBrief | null> {
    const snap = await briefRef(userEmail, eventId).get();
    return snap.exists ? (snap.data() as MeetingBrief) : null;
  },
  async set(userEmail: string, brief: MeetingBrief): Promise<void> {
    await briefRef(userEmail, brief.eventId).set(brief);
  },
  async markEmailed(userEmail: string, eventId: string): Promise<void> {
    await briefRef(userEmail, eventId).update({ emailed: true });
  },
  async listUpcoming(userEmail: string): Promise<MeetingBrief[]> {
    const nowIso = new Date().toISOString();
    const snap = await db()
      .collection("users")
      .doc(emailToId(userEmail))
      .collection("briefs")
      .where("eventStart", ">=", nowIso)
      .orderBy("eventStart", "asc")
      .limit(20)
      .get();
    return snap.docs.map((d) => d.data() as MeetingBrief);
  },
};

function briefRef(userEmail: string, eventId: string) {
  return db()
    .collection("users")
    .doc(emailToId(userEmail))
    .collection("briefs")
    .doc(eventId);
}

// ──────────────────────────────────────────────────────────────────────────
// Reply analyses (keyed by Gmail thread id)
// ──────────────────────────────────────────────────────────────────────────
export const analyses = {
  async get(userEmail: string, threadId: string): Promise<ReplyAnalysis | null> {
    const snap = await analysisRef(userEmail, threadId).get();
    return snap.exists ? (snap.data() as ReplyAnalysis) : null;
  },
  async set(userEmail: string, analysis: ReplyAnalysis): Promise<void> {
    await analysisRef(userEmail, analysis.threadId).set(analysis);
  },
};

function analysisRef(userEmail: string, threadId: string) {
  return db()
    .collection("users")
    .doc(emailToId(userEmail))
    .collection("analyses")
    .doc(threadId);
}

// ──────────────────────────────────────────────────────────────────────────
// Stalled deals (cadence plans for idle threads)
// ──────────────────────────────────────────────────────────────────────────
export const stalledDeals = {
  async get(userEmail: string, threadId: string): Promise<CadencePlan | null> {
    const snap = await stalledRef(userEmail, threadId).get();
    return snap.exists ? (snap.data() as CadencePlan) : null;
  },
  async set(userEmail: string, plan: CadencePlan): Promise<void> {
    await stalledRef(userEmail, plan.threadId).set(plan);
  },
  async list(userEmail: string): Promise<CadencePlan[]> {
    const snap = await db()
      .collection("users")
      .doc(emailToId(userEmail))
      .collection("stalledDeals")
      .orderBy("daysSinceLastReply", "desc")
      .limit(20)
      .get();
    return snap.docs.map((d) => d.data() as CadencePlan);
  },
};

function stalledRef(userEmail: string, threadId: string) {
  return db()
    .collection("users")
    .doc(emailToId(userEmail))
    .collection("stalledDeals")
    .doc(threadId);
}

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────
function emailToId(email: string): string {
  return email.toLowerCase().replace(/[^a-z0-9]/g, "_");
}

function safeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 200);
}
