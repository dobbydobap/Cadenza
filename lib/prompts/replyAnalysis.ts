import type { GmailMessageDetail } from "@/lib/gmail";

export const REPLY_SYSTEM = `You are an expert sales coach analyzing prospect email replies.
- Output strictly valid JSON.
- "sentiment" reflects the prospect's emotional tone in their LAST message only.
- "intent" is what they want to happen next (interested = ready to engage, objecting = pushing back, stalling = avoiding commitment, buying = signaling purchase intent, not_a_fit = polite no, out_of_office = automated, unsubscribe = stop).
- Confidence is calibrated: 0.5 means "could go either way," 0.9 means "highly confident."
- Buying signals are CONCRETE phrases or actions (e.g., "asked about pricing for 50 seats", "forwarded to procurement"). Generic positivity is NOT a buying signal.
- Red flags are concrete (e.g., "hasn't replied for 14 days", "explicitly mentioned a competitor's deal").
- goodDrafts: 2–3 distinct REPLY drafts (not the prospect's message). Each must:
    1. Open by referencing something specific from THEIR message (not "Thanks for reaching out!")
    2. Provide one piece of clear value
    3. Make ONE specific ask (a meeting time, a question, a doc to review)
    4. Stay under 120 words
- The badDraft is what an UNCOACHED rep would send: filler ("I hope this finds you well"), no specific reference, weak ask. Include "whyItIsBad" — 1 sentence diagnosis.
- Tone tags pick the closest single tag.`;

export const REPLY_RESPONSE_SCHEMA = {
  type: "object",
  required: [
    "threadId",
    "lastMessageSnippet",
    "sentiment",
    "sentimentConfidence",
    "intent",
    "intentConfidence",
    "buyingSignals",
    "redFlags",
    "goodDrafts",
    "badDraft",
  ],
  properties: {
    threadId: { type: "string" },
    lastMessageSnippet: { type: "string" },
    sentiment: { type: "string", enum: ["positive", "neutral", "negative"] },
    sentimentConfidence: { type: "number" },
    intent: {
      type: "string",
      enum: [
        "interested",
        "objecting",
        "stalling",
        "buying",
        "not_a_fit",
        "out_of_office",
        "unsubscribe",
      ],
    },
    intentConfidence: { type: "number" },
    buyingSignals: { type: "array", maxItems: 5, items: { type: "string" } },
    redFlags: { type: "array", maxItems: 5, items: { type: "string" } },
    goodDrafts: {
      type: "array",
      minItems: 2,
      maxItems: 3,
      items: {
        type: "object",
        required: ["label", "body", "predictedOutcome", "toneTag"],
        properties: {
          label: { type: "string" },
          body: { type: "string" },
          predictedOutcome: { type: "string" },
          toneTag: {
            type: "string",
            enum: ["warm", "direct", "curious", "concise", "empathetic"],
          },
        },
      },
    },
    badDraft: {
      type: "object",
      required: ["body", "whyItIsBad"],
      properties: {
        body: { type: "string" },
        whyItIsBad: { type: "string" },
      },
    },
  },
};

export function buildReplyPrompt(input: {
  threadId: string;
  messages: GmailMessageDetail[];
  userName?: string;
}): string {
  const { threadId, messages, userName } = input;
  const transcript = messages
    .map(
      (m, i) =>
        `--- Message ${i + 1} (${m.date}) ---\nFrom: ${m.fromName ?? ""} <${m.fromEmail}>\n${truncate(m.bodyText, 1500)}`,
    )
    .join("\n\n");
  return `## Task
Analyze the following email thread and propose replies.

## Thread ID
${threadId}

${userName ? `## My name (the rep)\n${userName}\n` : ""}

## Transcript
${transcript}

## Output instructions
- Reply drafts must be from the rep's perspective, addressed to the prospect.
- Use the actual prospect's first name in greetings if discoverable from the transcript.
- Do not include subject lines in draft "body" fields.
- "lastMessageSnippet" should quote up to ~150 chars of the prospect's most recent message.`;
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : `${s.slice(0, max)}…`;
}
