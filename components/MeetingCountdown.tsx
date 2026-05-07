"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { ConfidenceRing } from "@/components/ConfidenceRing";

/**
 * Live "next meeting" countdown. Shows minutes/seconds remaining and
 * a progress ring that fills as the meeting approaches.
 *
 * Window: ring fills smoothly from -3h (0%) to start (100%), then displays
 * "Now" until the meeting end time.
 */
export function MeetingCountdown({
  start,
  end,
  title,
}: {
  start: string; // ISO
  end?: string; // ISO
  title: string;
}) {
  const startMs = new Date(start).getTime();
  const endMs = end ? new Date(end).getTime() : startMs + 30 * 60_000;

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const msUntil = startMs - now;
  const inMeeting = now >= startMs && now <= endMs;
  const past = now > endMs;

  // Ring progress: 0% at -3h or earlier, 100% at start
  const windowMs = 3 * 60 * 60 * 1000;
  const elapsedInWindow = Math.max(0, windowMs - Math.max(0, msUntil));
  const progress = inMeeting ? 1 : Math.min(1, elapsedInWindow / windowMs);

  const label = past
    ? "Just wrapped"
    : inMeeting
      ? "In progress"
      : msUntil > 60 * 60_000
        ? formatHoursMinutes(msUntil)
        : formatMinutesSeconds(msUntil);

  return (
    <div className="glass relative flex items-center gap-4 rounded-xl p-4">
      <ConfidenceRing
        value={progress}
        size={52}
        strokeWidth={4}
        showLabel={false}
        label={`${Math.round(progress * 100)} percent of pre-meeting window elapsed`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {past ? "Last meeting" : inMeeting ? "Live now" : "Next meeting"}
        </div>
        <div className="mt-0.5 truncate font-display text-base font-semibold">
          {title}
        </div>
        <div className="font-mono text-sm tabular-nums text-[color:var(--color-muted-foreground)]">
          {label}
        </div>
      </div>
    </div>
  );
}

function formatMinutesSeconds(ms: number): string {
  if (ms <= 0) return "Starting now";
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function formatHoursMinutes(ms: number): string {
  const totalMin = Math.floor(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}
