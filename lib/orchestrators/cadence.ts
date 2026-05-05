import { synthesize } from "@/lib/gemini";
import { stalledDeals } from "@/lib/firestore";
import { CadencePlanSchema, type CadencePlan } from "@/lib/schemas";
import {
  CADENCE_SYSTEM,
  CADENCE_RESPONSE_SCHEMA,
  buildCadencePrompt,
} from "@/lib/prompts/cadencePlanner";
import type { GmailMessageDetail } from "@/lib/gmail";

export async function planCadence(input: {
  userEmail: string;
  threadId: string;
  prospectName: string;
  daysSinceLastReply: number;
  messages: GmailMessageDetail[];
}): Promise<CadencePlan> {
  const result = await synthesize({
    systemInstruction: CADENCE_SYSTEM,
    prompt: buildCadencePrompt({
      threadId: input.threadId,
      prospectName: input.prospectName,
      daysSinceLastReply: input.daysSinceLastReply,
      messages: input.messages,
      todayIso: new Date().toISOString(),
    }),
    responseSchema: CADENCE_RESPONSE_SCHEMA,
    validator: CadencePlanSchema,
    maxOutputTokens: 2048,
  });

  const stamped = {
    ...result,
    threadId: input.threadId,
    prospectName: input.prospectName,
    daysSinceLastReply: input.daysSinceLastReply,
    generatedAt: new Date().toISOString(),
  };

  await stalledDeals.set(input.userEmail, stamped).catch(() => {});
  return stamped;
}
