import type { Dossier } from "@/lib/schemas";
import type { CalendarEventLite } from "@/lib/calendar";

export const BRIEF_SYSTEM = `You are an elite sales coach preparing an account executive for a meeting in 30 minutes.
- Output strictly valid JSON.
- The meetingGoal must be specific to this prospect and meeting, not generic ("close the deal").
- Recommended agenda has 2–6 items, each <= 12 words.
- Risk flags identify what could derail this specific meeting (timing, attendees, prior friction). Don't list generic risks.
- The briefMarkdown is the human-readable artifact — it's what gets emailed to the rep. Format it as Markdown:
    # <meeting title>
    **<2-line situation>**
    ## Why now
    - <signal> — *<source title>*
    ## Talking points
    - <points>
    ## Likely objections
    - <objection> → <response>
    ## Open
    > <recommended opener>`;

export const BRIEF_RESPONSE_SCHEMA = {
  type: "object",
  required: [
    "eventId",
    "eventTitle",
    "eventStart",
    "attendeeEmail",
    "dossier",
    "meetingGoal",
    "recommendedAgenda",
    "riskFlags",
    "briefMarkdown",
  ],
  properties: {
    eventId: { type: "string" },
    eventTitle: { type: "string" },
    eventStart: { type: "string" },
    attendeeEmail: { type: "string" },
    dossier: { type: "object" }, // Pre-filled, mirror the dossier schema
    meetingGoal: { type: "string" },
    recommendedAgenda: {
      type: "array",
      minItems: 2,
      maxItems: 6,
      items: { type: "string" },
    },
    riskFlags: {
      type: "array",
      maxItems: 5,
      items: { type: "string" },
    },
    briefMarkdown: { type: "string" },
    emailed: { type: "boolean" },
  },
};

export function buildBriefPrompt(input: {
  event: CalendarEventLite;
  attendeeEmail: string;
  dossier: Dossier;
}): string {
  const { event, attendeeEmail, dossier } = input;
  return `## Task
Synthesize a sales meeting brief.

## Calendar event
Title: ${event.summary}
Start: ${event.start}
External attendee: ${attendeeEmail}
Description: ${event.description ?? "(none)"}

## Dossier (pre-filled — pass through into the output unchanged)
${JSON.stringify(dossier, null, 2)}

## Output instructions
- The output's "dossier" field MUST be the dossier above, copied verbatim.
- Synthesize meetingGoal, recommendedAgenda, riskFlags, briefMarkdown.
- briefMarkdown should embed the dossier's whyNow, talkingPoints, likelyObjections, and recommendedOpener.
- Do not invent attendees beyond what's listed.`;
}
