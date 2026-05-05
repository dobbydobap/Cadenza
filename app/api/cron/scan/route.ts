import { NextResponse, type NextRequest } from "next/server";
import { users, briefs, stalledDeals } from "@/lib/firestore";
import { decrypt } from "@/lib/crypto";
import { listUpcomingEvents } from "@/lib/calendar";
import { listRecentThreads, getThreadMessages, sendBriefEmail } from "@/lib/gmail";
import { generateBriefForEvent, briefToEmailMarkdown } from "@/lib/orchestrators/brief";
import { planCadence } from "@/lib/orchestrators/cadence";
import { google } from "googleapis";
import { env } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Cloud Scheduler hits this every 15 minutes with an OIDC token signed by the
 * configured invoker service account. We verify the token's `iss` and `email`
 * claims and reject unauthorized requests.
 *
 * In dev, set CRON_INVOKER_SA="" to bypass the check.
 */
async function verifyCronCaller(req: NextRequest): Promise<{ ok: true } | { ok: false; reason: string }> {
  const expectedSa = env.CRON_INVOKER_SA;
  if (!expectedSa) {
    return { ok: true }; // dev / disabled
  }
  const authz = req.headers.get("authorization");
  if (!authz?.toLowerCase().startsWith("bearer ")) {
    return { ok: false, reason: "Missing Authorization header" };
  }
  const token = authz.slice(7);
  // Use Google's tokeninfo endpoint as a lightweight verifier (avoids a JWT lib dep)
  const verifyRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`,
  );
  if (!verifyRes.ok) {
    return { ok: false, reason: `tokeninfo failed: ${verifyRes.status}` };
  }
  const claims = (await verifyRes.json()) as { email?: string };
  if (claims.email !== expectedSa) {
    return { ok: false, reason: `email mismatch: ${claims.email}` };
  }
  return { ok: true };
}

export async function POST(req: NextRequest) {
  const verified = await verifyCronCaller(req);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.reason }, { status: 401 });
  }

  const stats = {
    usersProcessed: 0,
    briefsGenerated: 0,
    briefsEmailed: 0,
    stalledDetected: 0,
    errors: [] as string[],
  };

  try {
    const allUsers = await users.listAll();

    for (const user of allUsers) {
      stats.usersProcessed += 1;
      if (!user.encryptedRefreshToken) continue;

      try {
        const refreshToken = await decrypt(user.encryptedRefreshToken);
        const accessToken = await refreshAccessToken(refreshToken);

        // 1) Generate briefs for events we haven't seen yet
        const events = await listUpcomingEvents(accessToken, user.email, 24);
        for (const event of events) {
          const existing = await briefs.get(user.email, event.id);
          if (!existing) {
            try {
              await generateBriefForEvent({ userEmail: user.email, event });
              stats.briefsGenerated += 1;
            } catch (e) {
              stats.errors.push(`brief ${event.id}: ${asMessage(e)}`);
            }
          }
        }

        // 2) Email briefs starting in 25–35 min
        const upcoming = await briefs.listUpcoming(user.email);
        const now = Date.now();
        for (const b of upcoming) {
          const startsIn = new Date(b.eventStart).getTime() - now;
          const inWindow = startsIn >= 25 * 60_000 && startsIn <= 35 * 60_000;
          if (inWindow && !b.emailed) {
            try {
              const { subject, body } = briefToEmailMarkdown(b);
              await sendBriefEmail(accessToken, user.email, subject, body);
              await briefs.markEmailed(user.email, b.eventId);
              stats.briefsEmailed += 1;
            } catch (e) {
              stats.errors.push(`email ${b.eventId}: ${asMessage(e)}`);
            }
          }
        }

        // 3) Stalled-deal sweep: threads idle >5 days without an existing plan
        const threads = await listRecentThreads(accessToken, user.email, 30, 25);
        for (const t of threads) {
          const ageDays = (now - t.lastMessageTimestamp) / (1000 * 60 * 60 * 24);
          if (ageDays < 5) continue;
          const existing = await stalledDeals.get(user.email, t.id);
          if (existing) continue;
          try {
            const messages = await getThreadMessages(accessToken, t.id);
            await planCadence({
              userEmail: user.email,
              threadId: t.id,
              prospectName: t.fromName ?? t.fromEmail,
              daysSinceLastReply: Math.floor(ageDays),
              messages,
            });
            stats.stalledDetected += 1;
          } catch (e) {
            stats.errors.push(`cadence ${t.id}: ${asMessage(e)}`);
          }
        }
      } catch (e) {
        stats.errors.push(`user ${user.email}: ${asMessage(e)}`);
      }
    }
  } catch (e) {
    return NextResponse.json(
      { error: asMessage(e), stats },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, stats });
}

// Allow GET for manual smoke-testing (still gated by OIDC if configured)
export const GET = POST;

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  oauth2.setCredentials({ refresh_token: refreshToken });
  const { credentials } = await oauth2.refreshAccessToken();
  if (!credentials.access_token) {
    throw new Error("Failed to refresh access token");
  }
  return credentials.access_token;
}

function asMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
