import * as React from "react";
import { cn } from "@/lib/utils";

export interface BentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  span?: "1" | "2" | "3";
  rowSpan?: "1" | "2";
  accent?: boolean;
}

/**
 * A glass-bordered grid tile for the marketing landing.
 */
export function BentoCard({
  className,
  children,
  span = "1",
  rowSpan = "1",
  accent = false,
  ...props
}: BentoCardProps) {
  const spanClass = {
    "1": "md:col-span-1",
    "2": "md:col-span-2",
    "3": "md:col-span-3",
  }[span];
  const rowSpanClass = {
    "1": "md:row-span-1",
    "2": "md:row-span-2",
  }[rowSpan];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-card)]/60 p-6 transition-colors hover:border-[color:var(--color-accent)]/30",
        spanClass,
        rowSpanClass,
        accent &&
          "bg-gradient-to-br from-[color:var(--color-card)]/80 via-[color:var(--color-card)]/60 to-[color:var(--color-accent)]/5",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(600px circle at var(--mx, 50%) var(--my, 50%), hsl(263 80% 70% / 0.12), transparent 40%)",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
