import { z } from "zod";

// ────────────────────────────────────────────────────────────────────────
// Citation — used everywhere a Gemini claim needs a source
// ────────────────────────────────────────────────────────────────────────
export const CitationSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(300),
  snippet: z.string().max(500).optional(),
});
export type Citation = z.infer<typeof CitationSchema>;

// ────────────────────────────────────────────────────────────────────────
// 1) Prospect Dossier — output of the research engine
// ────────────────────────────────────────────────────────────────────────
export const DossierSchema = z.object({
  prospectName: z.string().min(1).max(200),
  prospectRole: z.string().max(200).nullable(),
  companyName: z.string().min(1).max(200),
  companyDomain: z.string().max(200).nullable(),
  industry: z.string().max(100).nullable(),
  companySizeEstimate: z
    .enum(["1-10", "11-50", "51-200", "201-1000", "1001-5000", "5000+"])
    .nullable(),
  summary: z.string().min(20).max(800),
  whyNow: z
    .array(
      z.object({
        signal: z.string().min(10).max(300),
        category: z.enum([
          "funding",
          "hiring",
          "exec_change",
          "product_launch",
          "press",
          "social",
          "competitor",
          "other",
        ]),
        confidence: z.number().min(0).max(1),
        source: CitationSchema,
      }),
    )
    .max(5),
  talkingPoints: z.array(z.string().min(10).max(300)).min(1).max(7),
  likelyObjections: z
    .array(
      z.object({
        objection: z.string().min(10).max(300),
        suggestedResponse: z.string().min(10).max(500),
      }),
    )
    .max(5),
  recommendedOpener: z.string().min(20).max(500),
  generatedAt: z.string().datetime().optional(),
});
export type Dossier = z.infer<typeof DossierSchema>;

// ────────────────────────────────────────────────────────────────────────
// 2) Meeting Brief — generated for each calendar event
// ────────────────────────────────────────────────────────────────────────
export const MeetingBriefSchema = z.object({
  eventId: z.string(),
  eventTitle: z.string(),
  eventStart: z.string().datetime(),
  attendeeEmail: z.string().email(),
  dossier: DossierSchema,
  meetingGoal: z.string().min(10).max(300),
  recommendedAgenda: z.array(z.string().min(5).max(200)).min(2).max(6),
  riskFlags: z.array(z.string().min(5).max(300)).max(5),
  briefMarkdown: z.string().min(100),
  emailed: z.boolean().default(false),
  generatedAt: z.string().datetime().optional(),
});
export type MeetingBrief = z.infer<typeof MeetingBriefSchema>;

// ────────────────────────────────────────────────────────────────────────
// 3) Reply Analysis — Gmail thread classification + drafted replies
// ────────────────────────────────────────────────────────────────────────
export const SentimentSchema = z.enum(["positive", "neutral", "negative"]);
export const IntentSchema = z.enum([
  "interested",
  "objecting",
  "stalling",
  "buying",
  "not_a_fit",
  "out_of_office",
  "unsubscribe",
]);

export const ReplyDraftSchema = z.object({
  label: z.string().min(3).max(60), // e.g. "Direct ask for next step"
  body: z.string().min(20).max(2000),
  predictedOutcome: z.string().min(10).max(300),
  toneTag: z.enum(["warm", "direct", "curious", "concise", "empathetic"]),
});
export type ReplyDraft = z.infer<typeof ReplyDraftSchema>;

export const ReplyAnalysisSchema = z.object({
  threadId: z.string(),
  lastMessageSnippet: z.string().max(500),
  sentiment: SentimentSchema,
  sentimentConfidence: z.number().min(0).max(1),
  intent: IntentSchema,
  intentConfidence: z.number().min(0).max(1),
  buyingSignals: z.array(z.string().min(5).max(200)).max(5),
  redFlags: z.array(z.string().min(5).max(200)).max(5),
  goodDrafts: z.array(ReplyDraftSchema).min(2).max(3),
  badDraft: z.object({
    body: z.string().min(20).max(1000),
    whyItIsBad: z.string().min(10).max(300),
  }),
  generatedAt: z.string().datetime().optional(),
});
export type ReplyAnalysis = z.infer<typeof ReplyAnalysisSchema>;

// ────────────────────────────────────────────────────────────────────────
// 4) Follow-up Cadence — plan for stalled deals
// ────────────────────────────────────────────────────────────────────────
export const CadencePlanSchema = z.object({
  threadId: z.string(),
  prospectName: z.string(),
  daysSinceLastReply: z.number().int().nonnegative(),
  recommendedNextTouch: z.object({
    when: z.string().datetime(),
    channel: z.enum(["email", "linkedin", "phone"]),
    tone: z.enum(["warm", "direct", "break_up", "value_add"]),
    rationale: z.string().min(10).max(300),
  }),
  draftMessage: z.object({
    subject: z.string().max(150).optional(),
    body: z.string().min(20).max(2000),
  }),
  shouldBreakUp: z.boolean(),
  generatedAt: z.string().datetime().optional(),
});
export type CadencePlan = z.infer<typeof CadencePlanSchema>;

// ────────────────────────────────────────────────────────────────────────
// API request/response envelopes
// ────────────────────────────────────────────────────────────────────────
export const ResearchRequestSchema = z.object({
  query: z.string().min(2).max(500), // LinkedIn URL, domain, or "Name @ Company"
});
export type ResearchRequest = z.infer<typeof ResearchRequestSchema>;

export const SendReplyRequestSchema = z.object({
  threadId: z.string().min(1),
  draftBody: z.string().min(10).max(5000),
  draftSubject: z.string().max(300).optional(),
});
export type SendReplyRequest = z.infer<typeof SendReplyRequestSchema>;

// ────────────────────────────────────────────────────────────────────────
// Helper: convert a Zod schema to a plain JSON Schema for Gemini structured output.
// Gemini's responseSchema wants a subset of OpenAPI 3.0 schema. We hand-author
// these in the prompt builders to keep them minimal — see lib/gemini.ts.
// ────────────────────────────────────────────────────────────────────────
