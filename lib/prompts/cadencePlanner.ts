import type { GmailMessageDetail } from "@/lib/gmail";

export const CADENCE_SYSTEM = `You are an expert sales coach planning the next follow-up for a stalled deal.
- Output strictly valid JSON.
- "recommendedNextTouch.when" must be an ISO-8601 datetime in the FUTURE relative to "today".
- Skip weekends; pick a Tue/Wed/Thu morning in the prospect's likely timezone for highest reply rates.
- "tone" guidance:
    - 5–10 days idle  → "warm" (re-engage with value)
    - 11–20 days idle → "direct" (single clear ask)
    - 21–30 days idle → "value_add" (share useful resource, low ask)
    - 30+ days idle   → "break_up" (final outreach; signal we'll stop unless they reply)
- "shouldBreakUp" is true ONLY when 30+ days idle.
- "draftMessage.body" is what the rep should send. Reference one specific fact from the thread in the first sentence. Under 100 words.
- The rationale is one sentence justifying the timing AND tone choice.`;

export const CADENCE_RESPONSE_SCHEMA = {
  type: "object",
  required: [
    "threadId",
    "prospectName",
    "daysSinceLastReply",
    "recommendedNextTouch",
    "draftMessage",
    "shouldBreakUp",
  ],
  properties: {
    threadId: { type: "string" },
    prospectName: { type: "string" },
    daysSinceLastReply: { type: "integer" },
    recommendedNextTouch: {
      type: "object",
      required: ["when", "channel", "tone", "rationale"],
      properties: {
        when: { type: "string" },
        channel: { type: "string", enum: ["email", "linkedin", "phone"] },
        tone: {
          type: "string",
          enum: ["warm", "direct", "break_up", "value_add"],
        },
        rationale: { type: "string" },
      },
    },
    draftMessage: {
      type: "object",
      required: ["body"],
      properties: {
        subject: { type: "string" },
        body: { type: "string" },
      },
    },
    shouldBreakUp: { type: "boolean" },
  },
};

export function buildCadencePrompt(input: {
  threadId: string;
  prospectName: string;
  daysSinceLastReply: number;
  messages: GmailMessageDetail[];
  todayIso: string;
}): string {
  const transcript = input.messages
    .slice(-3) // last 3 messages give enough context
    .map(
      (m) =>
        `(${m.date}) ${m.fromName ?? m.fromEmail}: ${m.bodyText.slice(0, 600)}`,
    )
    .join("\n\n");

  return `## Task
Plan the next follow-up touch for a stalled deal.

## Context
Thread ID: ${input.threadId}
Prospect: ${input.prospectName}
Days since last reply: ${input.daysSinceLastReply}
Today: ${input.todayIso}

## Recent messages
${transcript}

## Output
- "when" must be a future datetime, weekday morning, in ISO-8601.
- Match tone to days-since-reply per the system rules.
- Draft body references a specific fact from the thread.`;
}
