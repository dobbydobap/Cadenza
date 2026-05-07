import { Calendar, Mail, AlertCircle, ArrowRight, Sparkles, Headphones } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfidenceRing } from "@/components/ConfidenceRing";
import { MeetingCountdown } from "@/components/MeetingCountdown";
import { FadeIn, FadeInGroup, FadeInChild } from "@/components/FadeIn";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { auth } from "@/auth";
import { briefs, stalledDeals } from "@/lib/firestore";
import { demo, demoEnabled } from "@/lib/demo";
import type { MeetingBrief, CadencePlan } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const isDemo = demoEnabled(params);

  let upcomingBriefs: MeetingBrief[] = [];
  let stalled: CadencePlan[] = [];
  let userName = "there";

  if (isDemo) {
    [upcomingBriefs, stalled] = await Promise.all([
      demo.briefs(),
      demo.stalled(),
    ]);
    userName = "Shaurya";
  } else {
    const session = await auth();
    if (session?.user?.email) {
      [upcomingBriefs, stalled] = await Promise.all([
        briefs.listUpcoming(session.user.email).catch(() => []),
        stalledDeals.list(session.user.email).catch(() => []),
      ]);
      userName = (session.user.name?.split(" ")[0] ?? session.user.email.split("@")[0]) ?? "there";
    }
  }

  const greeting = getGreeting();
  const nextBrief = upcomingBriefs[0];

  return (
    <div className="space-y-10">
      {/* ─────────── Hero header ─────────── */}
      <FadeIn as="header" duration={0.6}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              {greeting}, {userName}
            </p>
            <h1 className="font-display mt-2 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[1] tracking-[-0.025em]">
              <span className="text-[color:var(--color-foreground)]">
                {upcomingBriefs.length > 0
                  ? `${upcomingBriefs.length} ${upcomingBriefs.length === 1 ? "meeting" : "meetings"}`
                  : "Nothing"}
              </span>
              <span className="text-soft">
                {upcomingBriefs.length > 0 ? " on the calendar." : " on deck."}
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-[color:var(--color-muted-foreground)]">
              {nextBrief ? (
                <>
                  Next up:{" "}
                  <span className="text-[color:var(--color-foreground)]">
                    {nextBrief.dossier.prospectName}
                  </span>{" "}
                  at{" "}
                  <span className="text-[color:var(--color-foreground)]">
                    {nextBrief.dossier.companyName}
                  </span>
                  . Brief is ready
                  {nextBrief.emailed ? " · already in your inbox" : ""}.
                </>
              ) : (
                <>
                  Briefs auto-generate 30 minutes before each external meeting.
                  Try Demo Mode to see one.
                </>
              )}
            </p>
          </div>

          {nextBrief && (
            <div className="lg:w-80">
              <MeetingCountdown
                start={nextBrief.eventStart}
                title={nextBrief.eventTitle}
              />
            </div>
          )}
        </div>
      </FadeIn>

      {/* ─────────── Stat row ─────────── */}
      <FadeInGroup
        as="section"
        stagger={0.07}
        className="grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        <h2 id="stats" className="sr-only">
          Stats
        </h2>
        <FadeInChild>
          <Stat
            label="Upcoming briefs"
            value={upcomingBriefs.length}
            icon={<Calendar className="h-4 w-4" />}
          />
        </FadeInChild>
        <FadeInChild>
          <Stat
            label="Stalled deals"
            value={stalled.length}
            icon={<AlertCircle className="h-4 w-4" />}
          />
        </FadeInChild>
        <FadeInChild>
          <Stat
            label="Why-now signals"
            value={upcomingBriefs.reduce(
              (sum, b) => sum + b.dossier.whyNow.length,
              0,
            )}
            icon={<Sparkles className="h-4 w-4" />}
          />
        </FadeInChild>
        <FadeInChild>
          <Stat
            label="Talking points"
            value={upcomingBriefs.reduce(
              (sum, b) => sum + b.dossier.talkingPoints.length,
              0,
            )}
            icon={<Mail className="h-4 w-4" />}
          />
        </FadeInChild>
      </FadeInGroup>

      {/* ─────────── Briefs ─────────── */}
      <section aria-labelledby="upcoming">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 id="upcoming" className="font-display text-2xl font-semibold">
              Upcoming meetings
            </h2>
            <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
              Auto-prepared by the agent. Click any card to see the full brief.
            </p>
          </div>
          <Badge variant="secondary">{upcomingBriefs.length}</Badge>
        </div>

        {upcomingBriefs.length === 0 ? (
          <EmptyState
            title="No briefs yet"
            description={
              isDemo
                ? "Demo data should populate this. Re-seed if empty."
                : "Briefs are generated automatically 30 min before each external meeting."
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingBriefs.map((b) => (
              <BriefSummary key={b.eventId} brief={b} isDemo={isDemo} />
            ))}
          </div>
        )}
      </section>

      {/* ─────────── Stalled deals ─────────── */}
      <section aria-labelledby="stalled">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 id="stalled" className="font-display text-2xl font-semibold">
              Stalled deals
            </h2>
            <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
              Threads idle &gt; 5 days. Cadenza already drafted the next-touch.
            </p>
          </div>
          <Badge variant="warning">{stalled.length}</Badge>
        </div>

        {stalled.length === 0 ? (
          <EmptyState
            title="No stalled deals"
            description="Threads idle longer than 5 days will surface here with a recommended next-touch."
          />
        ) : (
          <div className="space-y-3">
            {stalled.map((s) => (
              <StalledCard key={s.threadId} plan={s} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function BriefSummary({ brief, isDemo }: { brief: MeetingBrief; isDemo: boolean }) {
  const start = new Date(brief.eventStart);
  const dossier = brief.dossier;
  const href = isDemo
    ? `/brief/${brief.eventId}?demo=1`
    : `/brief/${brief.eventId}`;
  const audioHref = isDemo
    ? `/api/brief/${brief.eventId}/audio?demo=1`
    : `/api/brief/${brief.eventId}/audio`;
  return (
    <Card className="group relative overflow-hidden transition-all hover:border-[color:var(--color-accent)]/40">
      <CardContent className="p-5">
        <div className="mb-3 flex items-start gap-3">
          <CompanyMonogram name={dossier.companyName} domain={dossier.companyDomain ?? undefined} />
          <div className="min-w-0 flex-1">
            <Link
              href={href}
              className="font-display block truncate text-base font-semibold transition-colors group-hover:text-[color:var(--color-accent)]"
            >
              {brief.eventTitle}
            </Link>
            <p className="text-xs text-[color:var(--color-muted-foreground)]">
              {start.toLocaleString(undefined, {
                weekday: "short",
                hour: "numeric",
                minute: "2-digit",
              })}
              {" · "}
              {dossier.prospectName}
            </p>
          </div>
          {brief.emailed ? (
            <Badge variant="success">Emailed</Badge>
          ) : (
            <Badge variant="secondary">Pending</Badge>
          )}
        </div>

        {dossier.whyNow.length > 0 && (
          <div className="mt-3 flex gap-3 rounded-lg bg-[color:var(--color-muted)]/30 p-3">
            <ConfidenceRing
              value={dossier.whyNow[0]!.confidence}
              size={36}
              strokeWidth={3}
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-mono uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                Why now
              </p>
              <p className="mt-0.5 line-clamp-2 leading-snug">
                {dossier.whyNow[0]!.signal}
              </p>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 text-[color:var(--color-muted-foreground)]">
            <span>{dossier.talkingPoints.length} talking points</span>
            <span aria-hidden="true">·</span>
            <span>{dossier.likelyObjections.length} objections</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={audioHref}
              className="inline-flex items-center gap-1 rounded-full border border-[color:var(--color-border)] px-2 py-0.5 text-[color:var(--color-muted-foreground)] transition-colors hover:border-[color:var(--color-accent)]/40 hover:text-[color:var(--color-foreground)]"
              aria-label="Listen to voice brief"
              prefetch={false}
            >
              <Headphones className="h-3 w-3" aria-hidden="true" />
              Listen
            </Link>
            <Link
              href={href}
              className="inline-flex items-center gap-1 font-medium text-[color:var(--color-accent)] hover:underline"
            >
              Open
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StalledCard({ plan }: { plan: CadencePlan }) {
  const next = new Date(plan.recommendedNextTouch.when);
  return (
    <Card className="group transition-all hover:border-[color:var(--color-accent)]/40">
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold">{plan.prospectName}</span>
            <Badge variant={plan.shouldBreakUp ? "danger" : "warning"}>
              {plan.daysSinceLastReply} days idle
            </Badge>
            <Badge variant="outline">
              {plan.recommendedNextTouch.tone.replace("_", " ")}
            </Badge>
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-[color:var(--color-muted-foreground)]">
            {plan.recommendedNextTouch.rationale}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-right">
            <p className="font-mono text-xs uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Next touch
            </p>
            <p className="text-sm font-medium">
              {next.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-[color:var(--color-muted-foreground)]">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-[color:var(--color-accent)]/10 text-[color:var(--color-accent)]">
            {icon}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
        </div>
        <p className="font-display mt-2 text-3xl font-bold">
          <AnimatedNumber value={value} />
        </p>
      </CardContent>
    </Card>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Card>
      <CardContent className="py-10 text-center">
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function CompanyMonogram({ name, domain }: { name: string; domain?: string }) {
  if (domain) {
    const favicon = `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`;
    return (
      <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-muted)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={favicon} alt="" width={24} height={24} className="rounded-sm" loading="lazy" />
      </div>
    );
  }
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = (name.charCodeAt(0) * 11) % 360;
  return (
    <div
      className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-semibold text-white"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%) 0%, hsl(${(hue + 60) % 360} 70% 50%) 100%)`,
      }}
      aria-hidden="true"
    >
      {initials || "?"}
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Late night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 22) return "Good evening";
  return "Late night";
}
