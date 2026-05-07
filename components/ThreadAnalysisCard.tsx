"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, ChevronRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfidenceRing } from "@/components/ConfidenceRing";
import { SentimentRibbon } from "@/components/SentimentRibbon";
import { cn } from "@/lib/utils";
import type { ReplyAnalysis, ReplyDraft } from "@/lib/schemas";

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
      if (onSend) await onSend(thread.id, draft);
      setSent(true);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="relative overflow-hidden">
      <SentimentRibbon sentiment={analysis.sentiment} intent={analysis.intent} />
      <CardContent className="p-6 pl-7">
        {/* Top row */}
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display truncate text-base font-semibold">
              {thread.subject}
            </h3>
            <p className="text-sm text-[color:var(--color-muted-foreground)]">
              {thread.fromName ? `${thread.fromName} · ` : ""}
              {thread.fromEmail}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <ConfidenceRing
                value={analysis.intentConfidence}
                size={40}
                strokeWidth={3}
                showLabel={false}
                label={`Intent confidence ${Math.round(analysis.intentConfidence * 100)} percent`}
              />
              <span className="font-mono mt-0.5 text-[10px] uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                {analysis.intent.replace("_", " ")}
              </span>
            </div>
            <Badge variant={INTENT_VARIANT[analysis.intent]}>
              {analysis.sentiment}
            </Badge>
          </div>
        </div>

        {/* Quoted snippet */}
        <p className="mb-5 rounded-md border-l-2 border-[color:var(--color-border)] bg-[color:var(--color-muted)]/30 p-3 text-sm italic text-[color:var(--color-muted-foreground)]">
          "{analysis.lastMessageSnippet}"
        </p>

        {/* Signals + flags */}
        {(analysis.buyingSignals.length > 0 || analysis.redFlags.length > 0) && (
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            {analysis.buyingSignals.length > 0 && (
              <SignalBlock
                title="Buying signals"
                items={analysis.buyingSignals}
                color="emerald"
                icon={<CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
              />
            )}
            {analysis.redFlags.length > 0 && (
              <SignalBlock
                title="Red flags"
                items={analysis.redFlags}
                color="red"
                icon={<AlertTriangle className="h-3 w-3" aria-hidden="true" />}
              />
            )}
          </div>
        )}

        {/* Drafts */}
        <div className="mb-3 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
            Reply drafts
          </p>
          <div className="flex flex-wrap gap-1">
            {analysis.goodDrafts.map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs transition-colors",
                  selected === i
                    ? "bg-gradient-brand text-white shadow-glow"
                    : "bg-[color:var(--color-muted)]/40 text-[color:var(--color-muted-foreground)] hover:bg-[color:var(--color-muted)]",
                )}
                aria-pressed={selected === i}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-3 rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-background)]/40 p-4"
          >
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
                  className={!isDemo && !sending ? "bg-gradient-brand text-white shadow-glow hover:opacity-95" : undefined}
                  aria-label={isDemo ? "Send disabled in demo mode" : "Send this reply"}
                >
                  <Send aria-hidden="true" />
                  {isDemo ? "Send (disabled in demo)" : sending ? "Sending…" : "Send via Gmail"}
                </Button>
              )}
              {sendError && (
                <span className="text-xs text-[color:var(--color-destructive)]">
                  {sendError}
                </span>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Counterfactual coach */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowBad((v) => !v)}
            aria-expanded={showBad}
            aria-controls={`bad-${thread.id}`}
            className="group flex items-center gap-1.5 text-xs text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]"
          >
            <ChevronRight
              aria-hidden="true"
              className={cn(
                "h-3 w-3 transition-transform duration-300",
                showBad && "rotate-90",
              )}
            />
            <span>See what most reps would write — and why it's worse</span>
          </button>

          <AnimatePresence initial={false}>
            {showBad && (
              <motion.div
                key="bad"
                id={`bad-${thread.id}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-dashed border-[color:var(--color-border)] bg-[color:var(--color-muted)]/20 p-4">
                  <p
                    className="strike-draw whitespace-pre-wrap text-sm leading-relaxed text-[color:var(--color-muted-foreground)]"
                    style={{ animationDelay: "120ms" }}
                  >
                    {analysis.badDraft.body}
                  </p>
                  <p className="mt-3 border-l-2 border-[color:var(--color-destructive)]/60 pl-3 text-xs italic text-[color:var(--color-muted-foreground)]">
                    Why it's bad: {analysis.badDraft.whyItIsBad}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}

function SignalBlock({
  title,
  items,
  color,
  icon,
}: {
  title: string;
  items: string[];
  color: "emerald" | "red";
  icon: React.ReactNode;
}) {
  const dotColor = color === "emerald" ? "bg-emerald-500" : "bg-red-500";
  return (
    <div>
      <p className="mb-2 flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
        {icon}
        {title}
      </p>
      <ul className="space-y-1.5 text-sm">
        {items.map((s, i) => (
          <li key={i} className="flex items-start gap-2">
            <span aria-hidden="true" className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${dotColor}`} />
            <span className="leading-snug">{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
