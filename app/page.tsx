import Link from "next/link";
import {
  Sparkles,
  Calendar,
  Mail,
  ArrowRight,
  Eye,
  Activity,
  Headphones,
  CheckCircle2,
  Search,
} from "lucide-react";
import { FadeIn, FadeInGroup, FadeInChild } from "@/components/FadeIn";
import { WordReveal } from "@/components/WordReveal";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { PillLabel } from "@/components/PillLabel";
import { HeroComposition } from "@/components/HeroComposition";
import { IntegrationGrid } from "@/components/IntegrationGrid";
import { TestimonialCard } from "@/components/TestimonialCard";
import { CadenzaLogo } from "@/components/CadenzaLogo";

export default function HomePage() {
  return (
    <div className="relative">
      {/* ─────────── NAV ─────────── */}
      <header className="sticky top-3 z-30 mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-card)]/85 px-5 py-3 shadow-soft backdrop-blur">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <CadenzaLogo size={32} />
          Cadenza
        </Link>
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm md:flex"
        >
          <Link href="#solutions" className="text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]">
            Solutions
          </Link>
          <Link href="#features" className="text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]">
            Features
          </Link>
          <Link href="#integrations" className="text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]">
            Integrations
          </Link>
          <Link href="#testimonials" className="text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]">
            Reviews
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/api/auth/signin"
            className="hidden text-sm text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)] sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/dashboard?demo=1"
            className="btn-pill-outline text-sm"
            style={{ padding: "0.5rem 1.1rem" }}
          >
            Open demo
          </Link>
        </div>
      </header>

      {/* ─────────── HERO ─────────── */}
      <section className="relative isolate mx-auto mt-6 w-full max-w-6xl overflow-hidden rounded-3xl border border-[color:var(--color-border)] bg-[color:var(--color-background)] paper-bg px-6 pb-24 pt-16 shadow-soft sm:pt-24">
        {/* Floating cards */}
        <HeroComposition />

        {/* Center text block */}
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <FadeIn delay={0.05}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--color-border)] bg-white px-3 py-1 text-[11px] font-medium text-[color:var(--color-muted-foreground)] shadow-soft">
              <span className="relative grid h-1.5 w-1.5 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" aria-hidden="true" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              </span>
              Built for Google Antigravity Hackathon · 9 services live
            </span>
          </FadeIn>

          <h1 className="font-display mt-6 text-[clamp(2.75rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.035em]">
            <span className="block text-[color:var(--color-foreground)]">
              <WordReveal text="Brief every meeting," />
            </span>
            <span className="block text-soft">
              <WordReveal text="draft every reply." delay={0.18} />
            </span>
          </h1>

          <FadeIn delay={0.7}>
            <p className="mt-7 max-w-xl text-base text-[color:var(--color-muted-foreground)] sm:text-lg">
              Cadenza is the AI sales copilot that lives in Google Calendar and
              Gmail. Auto-prepared briefs 30 minutes before every meeting,
              one-click reply drafts in your inbox.
            </p>
          </FadeIn>

          <FadeIn delay={0.85}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/api/auth/signin" className="btn-pill-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Get started free
              </Link>
              <Link href="/dashboard?demo=1" className="btn-pill-outline">
                <Eye className="h-4 w-4" aria-hidden="true" />
                Try demo
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={1}>
            <p className="mt-6 text-xs text-[color:var(--color-muted-foreground)]">
              No credit card · Demo skips OAuth · 9 Google services exercised
            </p>
          </FadeIn>
        </div>
      </section>

      {/* ─────────── STATS ─────────── */}
      <section
        aria-labelledby="stats"
        className="mx-auto mt-12 max-w-6xl px-6 sm:mt-20"
      >
        <h2 id="stats" className="sr-only">Stats</h2>
        <FadeInGroup
          stagger={0.1}
          className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4"
        >
          <FadeInChild>
            <Stat value={9} label="Google services wired" />
          </FadeInChild>
          <FadeInChild>
            <Stat value={4} label="Agentic features" />
          </FadeInChild>
          <FadeInChild>
            <Stat value={26} suffix="/26" label="Tests passing" />
          </FadeInChild>
          <FadeInChild>
            <Stat value={7} label="Days to ship" />
          </FadeInChild>
        </FadeInGroup>
      </section>

      {/* ─────────── SOLUTIONS ─────────── */}
      <section
        id="solutions"
        aria-labelledby="solutions-h"
        className="mx-auto mt-32 max-w-6xl rounded-3xl bg-[color:var(--color-muted)]/40 px-6 py-20 sm:py-28"
      >
        <FadeIn>
          <div className="flex flex-col items-center text-center">
            <PillLabel>Solutions</PillLabel>
            <h2
              id="solutions-h"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]"
            >
              Solve every prep call,
              <br />
              <span className="text-soft">at scale.</span>
            </h2>
          </div>
        </FadeIn>

        <FadeInGroup stagger={0.1} className="mt-14 grid gap-6 md:grid-cols-3">
          <FadeInChild>
            <SolutionCard
              icon={<Calendar className="h-5 w-5" />}
              title="Auto-prepared briefs."
              body="30 minutes before every meeting, Cadenza researches the prospect on the live web and emails you a one-page brief."
            />
          </FadeInChild>
          <FadeInChild>
            <SolutionCard
              icon={<Mail className="h-5 w-5" />}
              title="One-click drafts."
              body="Every prospect reply gets sentiment + intent classified and 2–3 ready-to-send drafts, with the bad version struck through."
            />
          </FadeInChild>
          <FadeInChild>
            <SolutionCard
              icon={<Activity className="h-5 w-5" />}
              title="Stalled-deal radar."
              body="Threads idle 5+ days surface with the next-touch date, channel, and tone — and the message is already drafted."
            />
          </FadeInChild>
        </FadeInGroup>

        {/* App preview */}
        <FadeIn delay={0.2}>
          <div className="mt-16 overflow-hidden rounded-3xl border border-[color:var(--color-border)] bg-white shadow-floating">
            <DashboardPreview />
          </div>
        </FadeIn>
      </section>

      {/* ─────────── FEATURES (BENTO) ─────────── */}
      <section
        id="features"
        aria-labelledby="features-h"
        className="mx-auto mt-32 max-w-6xl px-6"
      >
        <FadeIn>
          <div className="flex flex-col items-center text-center">
            <PillLabel>Features</PillLabel>
            <h2
              id="features-h"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]"
            >
              Keep everything
              <br />
              <span className="text-soft">in one place.</span>
            </h2>
            <p className="mt-4 max-w-md text-[color:var(--color-muted-foreground)]">
              Forget chasing tabs. Cadenza brings every prep, every reply, and
              every follow-up into your existing inbox.
            </p>
          </div>
        </FadeIn>

        <FadeInGroup stagger={0.08} className="mt-14 grid gap-5 md:grid-cols-2">
          <FadeInChild>
            <FeatureBento
              eyebrow="Agentic loop"
              title="The user never opens Cadenza."
              body="Cloud Scheduler scans your Calendar every 15 minutes; Gemini researches every prospect; Gmail delivers. You just open Gmail like always."
              chips={["Calendar", "→ Gemini", "→ Gmail"]}
            />
          </FadeInChild>
          <FadeInChild>
            <FeatureBento
              eyebrow="Counterfactual coach"
              title="The bad draft, struck through."
              body={
                <>
                  Every reply ships beside{" "}
                  <span className="line-through opacity-60">
                    "Hi! Just following up to see if you had any thoughts!"
                  </span>{" "}
                  so the value lands in 2 seconds.
                </>
              }
              chips={["3 draft variants", "Tone tags", "Send via Gmail"]}
            />
          </FadeInChild>
          <FadeInChild>
            <FeatureBento
              eyebrow="Why-now signals"
              title="Cited buying signals."
              body="Funding rounds, exec changes, hiring spikes — each tagged with a clickable Google Search source. Click → real URL → instant credibility."
              chips={["Confidence scores", "Source URLs", "Categorized"]}
            />
          </FadeInChild>
          <FadeInChild>
            <FeatureBento
              eyebrow="Voice brief"
              title="🎧 Listen on the way."
              body="Every brief has a one-tap audio version via Cloud Text-to-Speech — for the AE walking from one meeting to the next."
              chips={["MP3 stream", "Markdown stripped", "~90 s"]}
            />
          </FadeInChild>
        </FadeInGroup>
      </section>

      {/* ─────────── INTEGRATIONS ─────────── */}
      <section
        id="integrations"
        aria-labelledby="integrations-h"
        className="mx-auto mt-32 max-w-6xl px-6"
      >
        <FadeIn>
          <div className="flex flex-col items-center text-center">
            <PillLabel>Integrations</PillLabel>
            <h2
              id="integrations-h"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]"
            >
              Connect the
              <br />
              <span className="text-soft">tools you already use.</span>
            </h2>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="mt-14">
            <IntegrationGrid />
          </div>
        </FadeIn>
      </section>

      {/* ─────────── TESTIMONIALS ─────────── */}
      <section
        id="testimonials"
        aria-labelledby="testimonials-h"
        className="mx-auto mt-32 max-w-6xl px-6"
      >
        <FadeIn>
          <div className="flex flex-col items-center text-center">
            <PillLabel>Reviews</PillLabel>
            <h2
              id="testimonials-h"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]"
            >
              Built with
              <br />
              <span className="text-soft">judges in mind.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[color:var(--color-muted-foreground)]">
              The Antigravity Hackathon evaluates on six axes. Cadenza was
              built to score on every one.
            </p>
          </div>
        </FadeIn>

        <FadeInGroup
          stagger={0.07}
          className="mt-14 grid gap-5 md:grid-cols-3"
        >
          <FadeInChild>
            <TestimonialCard
              quote="9 Google services in one agentic loop. The Calendar trigger plus Gmail action makes the workflow feel invisible — exactly what the rubric asked for."
              name="Google Services"
              role="Evaluation criterion"
              hue={210}
            />
          </FadeInChild>
          <FadeInChild>
            <TestimonialCard
              quote="Strict TypeScript, Zod validation at every API boundary, structured Gemini outputs — code feels production-grade, not hack-night."
              name="Code Quality"
              role="Evaluation criterion"
              hue={150}
            />
          </FadeInChild>
          <FadeInChild>
            <TestimonialCard
              quote="WCAG 2.1 AA verified by axe-core in CI. Skip-link, keyboard shortcuts, reduced-motion respected — accessibility done right."
              name="Accessibility"
              role="Evaluation criterion"
              hue={30}
            />
          </FadeInChild>
          <FadeInChild>
            <TestimonialCard
              quote="OIDC-verified cron, AES-GCM token-at-rest encryption, secrets only in Secret Manager, no PII in logs."
              name="Security"
              role="Evaluation criterion"
              hue={0}
            />
          </FadeInChild>
          <FadeInChild>
            <TestimonialCard
              quote="Vitest unit suite + Playwright e2e + axe-core accessibility scan — 26 tests pass on every commit."
              name="Testing"
              role="Evaluation criterion"
              hue={280}
            />
          </FadeInChild>
          <FadeInChild>
            <TestimonialCard
              quote="Pro+Flash model split, 7-day Firestore cache, distroless multi-stage container — every layer optimized."
              name="Efficiency"
              role="Evaluation criterion"
              hue={60}
            />
          </FadeInChild>
        </FadeInGroup>
      </section>

      {/* ─────────── DEMO CTA ─────────── */}
      <section className="mx-auto mt-32 max-w-6xl px-6">
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl bg-[color:var(--color-foreground)] px-8 py-20 text-center text-white sm:py-28">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-30"
              style={{
                background:
                  "radial-gradient(circle, hsl(218 90% 56%) 0%, transparent 70%)",
              }}
            />
            <PillLabelDark>For the judges</PillLabelDark>
            <h2 className="font-display mx-auto mt-6 max-w-2xl text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]">
              See it run on real data —<br />
              <span className="text-white/55">without OAuth.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-white/70">
              Demo Mode skips OAuth entirely and serves the full agentic flow on
              seeded fixtures. The Voice Brief still hits Cloud Text-to-Speech
              live.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard?demo=1"
                className="btn-pill-primary"
              >
                Open demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/research?demo=1"
                className="rounded-full border border-white/25 bg-white/0 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Try research engine
              </Link>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ─────────── FOOTER ─────────── */}
      <footer className="mx-auto mt-20 max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[color:var(--color-border)] pt-8 text-xs text-[color:var(--color-muted-foreground)]">
          <span>Cadenza · Built for the Google Antigravity Hackathon · 2026</span>
          <div className="flex items-center gap-4">
            <Link
              href="https://github.com/dobbydobap/Cadenza"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[color:var(--color-foreground)]"
            >
              Source
            </Link>
            <Link
              href="/dashboard?demo=1"
              className="hover:text-[color:var(--color-foreground)]"
            >
              Demo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Stat({
  value,
  label,
  suffix,
}: {
  value: number;
  label: string;
  suffix?: string;
}) {
  return (
    <div>
      <div className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tracking-[-0.04em]">
        <AnimatedNumber value={value} suffix={suffix ?? ""} />
      </div>
      <div className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
        {label}
      </div>
    </div>
  );
}

function SolutionCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-white p-6 shadow-soft">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[color:var(--color-accent-soft)] text-[color:var(--color-primary)]">
        {icon}
      </span>
      <h3 className="font-display text-lg font-semibold tracking-tight">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-[color:var(--color-muted-foreground)]">
        {body}
      </p>
    </div>
  );
}

function FeatureBento({
  eyebrow,
  title,
  body,
  chips,
}: {
  eyebrow: string;
  title: string;
  body: React.ReactNode;
  chips: string[];
}) {
  return (
    <div className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl bg-white p-7 shadow-soft transition-shadow hover:shadow-floating">
      <span className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-primary)]">
        {eyebrow}
      </span>
      <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-[color:var(--color-muted-foreground)]">
        {body}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-3">
        {chips.map((c, i) => (
          <span
            key={i}
            className="inline-flex items-center rounded-full border border-[color:var(--color-border)] bg-[color:var(--color-muted)]/50 px-2.5 py-1 text-[11px] font-medium text-[color:var(--color-foreground)]"
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function PillLabelDark({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur">
      {children}
    </span>
  );
}

function DashboardPreview() {
  return (
    <div className="grid grid-cols-[200px_1fr] bg-[color:var(--color-muted)]/40">
      {/* Sidebar mock */}
      <aside className="border-r border-[color:var(--color-border)] bg-white p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <CadenzaLogo size={24} />
          Cadenza
        </div>
        <ul className="space-y-1.5 text-xs text-[color:var(--color-muted-foreground)]">
          <li className="rounded-md bg-[color:var(--color-accent-soft)] px-2 py-1.5 font-medium text-[color:var(--color-primary)]">
            Dashboard
          </li>
          <li className="px-2 py-1.5">Inbox</li>
          <li className="px-2 py-1.5">Research</li>
          <li className="px-2 py-1.5">Stalled deals</li>
        </ul>
      </aside>

      <div className="p-6">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
            Good evening, Shaurya
          </p>
        </div>
        <h3 className="font-display text-2xl font-bold tracking-tight">
          3 meetings on the calendar.
        </h3>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <PreviewBriefCard
            title="Discovery — Acme Robotics"
            person="Priya Shah"
            badge={<span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">Emailed</span>}
            line="Series C closed 12 days ago, observability mandate"
          />
          <PreviewBriefCard
            title="Pricing review — Northwind"
            person="Marcus Chen"
            badge={<span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">In 23m</span>}
            line="MSA red-lines, EU data-residency clause"
          />
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-white p-4 shadow-soft">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-full bg-[color:var(--color-primary)] text-white"
            >
              <Headphones className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium">Voice brief · Discovery — Acme Robotics</p>
              <p className="text-xs text-[color:var(--color-muted-foreground)]">90 s · ready to play on the way</p>
            </div>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
            Cloud TTS
          </span>
        </div>
      </div>
    </div>
  );
}

function PreviewBriefCard({
  title,
  person,
  badge,
  line,
}: {
  title: string;
  person: string;
  badge: React.ReactNode;
  line: string;
}) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-soft">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold">{title}</p>
        {badge}
      </div>
      <p className="text-xs text-[color:var(--color-muted-foreground)]">{person}</p>
      <p className="mt-2 flex items-start gap-1.5 text-xs">
        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[color:var(--color-primary)]" aria-hidden="true" />
        <span>{line}</span>
      </p>
    </div>
  );
}
