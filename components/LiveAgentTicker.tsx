"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";

/**
 * "Live agent activity" ticker. Rotates through a small set of recent actions,
 * making the page feel alive without polling a real backend (we COULD, but for
 * the demo this is a fixed loop that resets every 6s).
 */
const DEFAULT_LINES = [
  "Prepared 3 briefs for tomorrow's meetings",
  "Analyzed 7 prospect threads — 2 buying signals",
  "Drafted 5 reply variants — all under 120 words",
  "Detected 1 stalled deal · scheduled re-engagement",
  "Listened to 1 voice brief on the way to standup",
];

export function LiveAgentTicker({
  lines = DEFAULT_LINES,
  intervalMs = 4200,
}: {
  lines?: string[];
  intervalMs?: number;
}) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setIdx((i) => (i + 1) % lines.length),
      intervalMs,
    );
    return () => window.clearInterval(id);
  }, [intervalMs, lines.length]);

  return (
    <div
      className="glass flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs"
      role="status"
      aria-live="polite"
    >
      <span
        className="relative grid h-2 w-2 place-items-center"
        aria-hidden="true"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
        <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      <Sparkles className="h-3 w-3 text-[color:var(--color-accent)]" aria-hidden="true" />
      <span className="text-[color:var(--color-muted-foreground)]">
        Cadenza ·
      </span>
      <div className="relative h-4 min-w-[18rem] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={idx}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 truncate text-[color:var(--color-foreground)]"
          >
            {lines[idx]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
