import { synthesize } from "@/lib/gemini";
import { briefs } from "@/lib/firestore";
import { MeetingBriefSchema, type MeetingBrief, type Dossier } from "@/lib/schemas";
import { generateDossier } from "@/lib/orchestrators/research";
import {
  BRIEF_SYSTEM,
  BRIEF_RESPONSE_SCHEMA,
  buildBriefPrompt,
} from "@/lib/prompts/meetingBrief";
import type { CalendarEventLite } from "@/lib/calendar";

export async function generateBriefForEvent(input: {
  userEmail: string;
  event: CalendarEventLite;
}): Promise<MeetingBrief> {
  const { userEmail, event } = input;

  const cached = await briefs.get(userEmail, event.id).catch(() => null);
  if (cached) return cached;

  const attendee = event.externalAttendees[0];
  if (!attendee) {
    throw new Error("Event has no external attendee");
  }

  const dossier = await generateDossier({
    query: attendee.email,
    prospectHint: { name: attendee.name, email: attendee.email },
  });

  const brief = await synthesize({
    systemInstruction: BRIEF_SYSTEM,
    prompt: buildBriefPrompt({ event, attendeeEmail: attendee.email, dossier }),
    responseSchema: BRIEF_RESPONSE_SCHEMA,
    validator: MeetingBriefSchema,
    maxOutputTokens: 4096,
  });

  // Force-overwrite the dossier from the prompt (defense against hallucination).
  const stamped: MeetingBrief = {
    ...brief,
    dossier,
    eventId: event.id,
    eventTitle: event.summary,
    eventStart: event.start,
    attendeeEmail: attendee.email,
    emailed: false,
    generatedAt: new Date().toISOString(),
  };

  await briefs.set(userEmail, stamped).catch(() => {
    /* ignore Firestore failure (local dev) */
  });
  return stamped;
}

export function briefToEmailMarkdown(brief: MeetingBrief): {
  subject: string;
  body: string;
} {
  const subject = `🎯 Meeting brief: ${brief.eventTitle} — ${formatTime(
    brief.eventStart,
  )}`;
  const body = `Hi — your prep for the meeting in ~30 minutes.

${brief.briefMarkdown}

— Sent by Cadenza · ${brief.dossier.whyNow.length} grounded signals · ${brief.dossier.talkingPoints.length} talking points`;
  return { subject, body };
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** A simplified surface used by reused dossier generation paths. */
export type { Dossier };
