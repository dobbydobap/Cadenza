"use client";

import { Calendar, Sparkles, Clock, Mail, Search, Headphones } from "lucide-react";
import { FloatingCard } from "@/components/FloatingCard";
import { CadenzaLogo } from "@/components/CadenzaLogo";

/**
 * Hero composition for the landing page — floating skeuomorphic cards
 * (sticky note, logo cube, stopwatch, today's meeting, briefs, integrations)
 * scattered around the hero text area.
 *
 * The container fills the available space; cards are absolutely positioned.
 */
export function HeroComposition() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      {/* ── Sticky note — top left ── */}
      <FloatingCard
        tilt={-7}
        driftDuration={6.5}
        driftDelay={0.1}
        initialDelay={0.1}
        className="absolute left-[2%] top-[8%] w-[200px]"
      >
        <div
          className="relative shadow-sticky"
          style={{
            background:
              "linear-gradient(180deg, hsl(48 95% 86%) 0%, hsl(48 90% 80%) 100%)",
          }}
        >
          <div className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full bg-red-500 shadow-md" />
          <p
            className="px-5 pb-5 pt-7 leading-tight text-zinc-800"
            style={{
              fontFamily: "var(--font-hand)",
              fontSize: "1.05rem",
              transform: "rotate(0deg)",
            }}
          >
            Mention the Series&nbsp;C in opener — they care about observability.
          </p>
        </div>
      </FloatingCard>

      {/* ── Small blue check tile — bottom-left of sticky ── */}
      <FloatingCard
        tilt={4}
        driftDuration={5.2}
        driftDelay={0.6}
        initialDelay={0.25}
        className="absolute left-[16%] top-[31%] w-[64px]"
      >
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white shadow-floating">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-[color:var(--color-primary)]">
            <CheckIcon />
          </div>
        </div>
      </FloatingCard>

      {/* ── Logo cube — top center ── */}
      <FloatingCard
        tilt={-3}
        driftDuration={5.6}
        driftDelay={0.35}
        initialDelay={0.05}
        className="absolute left-1/2 top-[10%] -translate-x-1/2"
      >
        <CadenzaLogo size={84} />
      </FloatingCard>

      {/* ── Stopwatch / countdown card — top right ── */}
      <FloatingCard
        tilt={6}
        driftDuration={6.2}
        driftDelay={0.8}
        initialDelay={0.18}
        className="absolute right-[6%] top-[6%] w-[100px]"
      >
        <div className="grid place-items-center rounded-3xl bg-white p-4 shadow-floating">
          <div className="relative grid h-16 w-16 place-items-center">
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="hsl(0 0% 86%)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="hsl(218 90% 56%)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="276"
                strokeDashoffset="69"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <Clock className="relative z-10 h-5 w-5 text-zinc-800" aria-hidden="true" />
          </div>
        </div>
      </FloatingCard>

      {/* ── Reminders meeting card — right ── */}
      <FloatingCard
        tilt={-5}
        driftDuration={7.2}
        driftDelay={0.2}
        initialDelay={0.3}
        className="absolute right-[2%] top-[28%] w-[260px]"
      >
        <div className="rounded-3xl bg-white p-5 shadow-floating">
          <p className="font-display mb-3 text-base font-semibold tracking-tight">
            Reminders
          </p>
          <div className="rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-muted)]/50 p-3">
            <p className="text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Today's meeting
            </p>
            <p className="mt-1 text-sm font-medium leading-tight">
              Discovery call — Acme Robotics
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-[color:var(--color-muted-foreground)]">
                Time
              </span>
              <span className="rounded-full bg-[color:var(--color-card)] px-2 py-0.5 text-xs font-medium ring-1 ring-[color:var(--color-border)]">
                <Clock className="mr-1 inline h-3 w-3" aria-hidden="true" />
                13:00 – 13:30
              </span>
            </div>
          </div>
        </div>
      </FloatingCard>

      {/* ── Today's briefs card — bottom left ── */}
      <FloatingCard
        tilt={4}
        driftDuration={6.8}
        driftDelay={0.45}
        initialDelay={0.4}
        className="absolute bottom-[2%] left-[2%] w-[280px]"
      >
        <div className="rounded-3xl bg-white p-5 shadow-floating">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-display text-base font-semibold tracking-tight">
              Today's briefs
            </p>
            <span className="text-xs text-[color:var(--color-muted-foreground)]">3</span>
          </div>
          <div className="space-y-2.5">
            <BriefRow name="Priya Shah" pct={92} hue="emerald" />
            <BriefRow name="Marcus Chen" pct={67} hue="amber" />
            <BriefRow name="Samira Okafor" pct={48} hue="blue" />
          </div>
        </div>
      </FloatingCard>

      {/* ── Integrations card — bottom right ── */}
      <FloatingCard
        tilt={-4}
        driftDuration={6.0}
        driftDelay={0.7}
        initialDelay={0.55}
        className="absolute bottom-[4%] right-[6%] w-[230px]"
      >
        <div className="rounded-3xl bg-white p-5 shadow-floating">
          <p className="font-display mb-3 text-sm font-semibold">9 Google services</p>
          <div className="grid grid-cols-3 gap-2">
            <LogoTile
              gradient="linear-gradient(135deg, hsl(0 80% 65%), hsl(354 78% 56%))"
              icon={<Mail className="h-4 w-4 text-white" strokeWidth={2.4} />}
            />
            <LogoTile
              gradient="linear-gradient(135deg, hsl(218 90% 60%), hsl(218 92% 50%))"
              icon={<Calendar className="h-4 w-4 text-white" strokeWidth={2.4} />}
            />
            <LogoTile
              gradient="linear-gradient(135deg, hsl(218 92% 62%), hsl(268 78% 62%))"
              icon={<Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />}
            />
            <LogoTile
              gradient="linear-gradient(135deg, hsl(45 95% 60%), hsl(38 95% 52%))"
              icon={<Search className="h-4 w-4 text-white" strokeWidth={2.4} />}
            />
            <LogoTile
              gradient="linear-gradient(135deg, hsl(8 80% 62%), hsl(355 75% 52%))"
              icon={<Headphones className="h-4 w-4 text-white" strokeWidth={2.4} />}
            />
            <LogoTile
              gradient="linear-gradient(135deg, hsl(220 14% 32%), hsl(220 14% 18%))"
              icon={<span className="text-[10px] font-bold text-white">+4</span>}
            />
          </div>
        </div>
      </FloatingCard>
    </div>
  );
}

function BriefRow({ name, pct, hue }: { name: string; pct: number; hue: "emerald" | "amber" | "blue" }) {
  const barColor =
    hue === "emerald"
      ? "bg-emerald-500"
      : hue === "amber"
        ? "bg-amber-500"
        : "bg-[color:var(--color-primary)]";
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="h-6 w-6 shrink-0 rounded-md"
          style={{
            background: `linear-gradient(135deg, hsl(${(name.charCodeAt(0) * 11) % 360} 70% 60%), hsl(${((name.charCodeAt(0) * 11) + 60) % 360} 70% 50%))`,
          }}
        />
        <span className="truncate text-sm">{name}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100">
          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[color:var(--color-muted-foreground)]">
          {pct}%
        </span>
      </div>
    </div>
  );
}

function LogoTile({
  gradient,
  icon,
}: {
  gradient: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className="grid h-10 w-10 place-items-center"
      style={{
        background: gradient,
        borderRadius: "12px",
        boxShadow:
          "inset 0 1px 0 hsl(0 0% 100% / 0.3), inset 0 -1px 0 hsl(0 0% 0% / 0.1), 0 2px 6px hsl(0 0% 0% / 0.08)",
      }}
      aria-hidden="true"
    >
      {icon}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-white"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
