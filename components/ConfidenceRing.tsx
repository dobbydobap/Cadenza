"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animated radial confidence ring (Apple-watch-style).
 * Renders a single SVG ring with a stroke-dasharray that animates from 0 → value
 * on first paint. Color shifts based on the value: green (≥0.8) → amber (≥0.6) → red.
 */
export function ConfidenceRing({
  value,
  size = 56,
  strokeWidth = 5,
  showLabel = true,
  label,
}: {
  /** 0-1 confidence */
  value: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const [drawn, setDrawn] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let start: number | null = null;
    const duration = 900;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3); // easeOutCubic

    function step(ts: number) {
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / duration);
      setDrawn(ease(t) * clamped);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    }
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [clamped]);

  const color =
    pct >= 80
      ? "hsl(150 70% 55%)"
      : pct >= 60
        ? "hsl(40 95% 60%)"
        : "hsl(0 80% 65%)";

  const dashOffset = circumference * (1 - drawn);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `Confidence ${pct} percent`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(240 12% 14%)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 6px ${color})`,
            transition: "stroke 200ms",
          }}
        />
      </svg>
      {showLabel && (
        <span className="absolute font-mono text-[11px] font-medium tabular-nums">
          {pct}
        </span>
      )}
    </div>
  );
}
