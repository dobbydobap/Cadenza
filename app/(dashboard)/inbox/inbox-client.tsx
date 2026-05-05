"use client";

import { ThreadAnalysisCard } from "@/components/ThreadAnalysisCard";
import type { GmailThreadLite } from "@/lib/gmail";
import type { ReplyAnalysis, ReplyDraft } from "@/lib/schemas";

export function InboxClientWrapper({
  items,
  isDemo,
}: {
  items: { thread: GmailThreadLite; analysis: ReplyAnalysis }[];
  isDemo: boolean;
}) {
  async function handleSend(threadId: string, draft: ReplyDraft) {
    const res = await fetch("/api/inbox/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threadId, draftBody: draft.body }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error ?? `HTTP ${res.status}`);
    }
  }

  return (
    <div className="space-y-4">
      {items.map(({ thread, analysis }) => (
        <ThreadAnalysisCard
          key={thread.id}
          thread={thread}
          analysis={analysis}
          onSend={isDemo ? undefined : handleSend}
          isDemo={isDemo}
        />
      ))}
    </div>
  );
}
