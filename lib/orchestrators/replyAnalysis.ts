import { synthesize } from "@/lib/gemini";
import { analyses } from "@/lib/firestore";
import { ReplyAnalysisSchema, type ReplyAnalysis } from "@/lib/schemas";
import {
  REPLY_SYSTEM,
  REPLY_RESPONSE_SCHEMA,
  buildReplyPrompt,
} from "@/lib/prompts/replyAnalysis";
import type { GmailMessageDetail } from "@/lib/gmail";

export async function analyzeThread(input: {
  userEmail: string;
  userName?: string;
  threadId: string;
  messages: GmailMessageDetail[];
  /** Skip cache and regenerate from scratch. */
  force?: boolean;
}): Promise<ReplyAnalysis> {
  const { userEmail, userName, threadId, messages, force = false } = input;

  if (!force) {
    const cached = await analyses.get(userEmail, threadId).catch(() => null);
    if (cached) return cached;
  }

  const result = await synthesize({
    systemInstruction: REPLY_SYSTEM,
    prompt: buildReplyPrompt({ threadId, messages, userName }),
    responseSchema: REPLY_RESPONSE_SCHEMA,
    validator: ReplyAnalysisSchema,
    maxOutputTokens: 4096,
  });

  const stamped = { ...result, threadId, generatedAt: new Date().toISOString() };
  await analyses.set(userEmail, stamped).catch(() => {});
  return stamped;
}
