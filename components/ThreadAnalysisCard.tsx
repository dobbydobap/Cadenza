"use client";

import { useState } from "react";
import { Send, ChevronRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReplyAnalysis, ReplyDraft } from "@/lib/schemas";

const SENTIMENT_VARIANT: Record<string, "success" | "warning" | "danger"> = {
  positive: "success",
  neutral: "warning",
  negative: "danger",
};

const INTENT_VARIANT: Record<string, "success" | "info" | "warning" | "danger"> = {
  buying: "success",
  interested: "success",
  objecting: "warning",
  stalling: "warning",
  not_a_fit: "danger",
  out_of_office: "info",
  unsubscribe: "danger",
};

export function ThreadAnalysisCard({
  thread,
  analysis,
  onSend,
  isDemo,
}: {
  thread: { id: string; subject: string; fromName: string | null; fromEmail: string };
  analysis: ReplyAnalysis;
  onSend?: (threadId: string, draft: ReplyDraft) => Promise<void>;
  isDemo: boolean;
}) {
  const [selected, setSelected] = useState<number>(0);
  const [showBad, setShowBad] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const draft = analysis.goodDrafts[selected]!;

  async function handleSend() {
    if (sending || sent) return;
    setSending(true);
    setSendError(null);
    try {
      if (onSend) {
        await onSend(thread.id, draft);
      }
      setSent(true);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{thread.subject}</CardTitle>
            <CardDescription>
              {thread.fromName ? `${thread.fromName} · ` : ""}
              {thread.fromEmail}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1">
            <Badge variant={SENTIMENT_VARIANT[analysis.sentiment]}>
              {analysis.sentiment} · {Math.round(analysis.sentimentConfidence * 100)}%
            </Badge>
            <Badge variant={INTENT_VARIANT[analysis.intent]}>
              {analysis.intent.replace("_", " ")} · {Math.round(analysis.intentConfidence * 100)}%
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="rounded-md bg-[color:var(--color-muted)] p-3 text-sm italic">
          "{analysis.lastMessageSnippet}"
        </p>

        {analysis.buyingSignals.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Buying signals
            </p>
            <ul className="space-y-1 text-sm">
              {analysis.buyingSignals.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.redFlags.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              Red flags
            </p>
            <ul className="space-y-1 text-sm">
              {analysis.redFlags.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-500" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Reply drafts
            </p>
            <div className="flex gap-1">
              {analysis.goodDrafts.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelected(i)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-ring)]",
                    selected === i
                      ? "bg-[color:var(--color-primary)] text-[color:var(--color-primary-foreground)]"
                      : "hover:bg-[color:var(--color-muted)]",
                  )}
                  aria-pressed={selected === i}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-md border border-[color:var(--color-border)] p-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{draft.toneTag}</Badge>
              <span className="text-xs text-[color:var(--color-muted-foreground)]">
                Predicted: {draft.predictedOutcome}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{draft.body}</p>
            <div className="flex items-center justify-between">
              {sent ? (
                <Badge variant="success">
                  <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                  Sent
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={handleSend}
                  disabled={sending || isDemo}
                  aria-label={isDemo ? "Send disabled in demo mode" : "Send this reply"}
                >
                  <Send aria-hidden="true" />
                  {isDemo ? "Send (disabled in demo)" : sending ? "Sending…" : "Send"}
                </Button>
              )}
              {sendError && (
                <span className="text-xs text-[color:var(--color-destructive)]">
                  {sendError}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowBad((v) => !v)}
            aria-expanded={showBad}
            aria-controls={`bad-${thread.id}`}
            className="flex items-center gap-1 text-xs text-[color:var(--color-muted-foreground)] hover:underline"
          >
            <ChevronRight
              aria-hidden="true"
              className={cn("h-3 w-3 transition-transform", showBad && "rotate-90")}
            />
            See what most reps would write (and why it's worse)
          </button>
          {showBad && (
            <div
              id={`bad-${thread.id}`}
              className="mt-2 rounded-md border border-dashed border-[color:var(--color-border)] p-4"
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[color:var(--color-muted-foreground)] line-through decoration-1">
                {analysis.badDraft.body}
              </p>
              <p className="mt-2 text-xs italic text-[color:var(--color-muted-foreground)]">
                Why it's bad: {analysis.badDraft.whyItIsBad}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
