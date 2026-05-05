import { Calendar, Clock, Mail, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

  if (isDemo) {
    [upcomingBriefs, stalled] = await Promise.all([
      demo.briefs(),
      demo.stalled(),
    ]);
  } else {
    const session = await auth();
    if (session?.user?.email) {
      [upcomingBriefs, stalled] = await Promise.all([
        briefs.listUpcoming(session.user.email).catch(() => []),
        stalledDeals.list(session.user.email).catch(() => []),
      ]);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Today</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Your meetings, briefs, and the deals that need attention.
        </p>
      </header>

      <section aria-labelledby="upcoming">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="upcoming" className="flex items-center gap-2 text-lg font-semibold">
            <Calendar aria-hidden="true" className="h-5 w-5" />
            Upcoming meetings
          </h2>
          <Badge variant="secondary">{upcomingBriefs.length}</Badge>
        </div>

        {upcomingBriefs.length === 0 ? (
          <EmptyState
            title="No briefs yet"
            description={
              isDemo
                ? "Demo data should populate this. Re-seed if empty."
                : "Briefs are generated automatically 30 min before each external meeting. Check back, or trigger /api/cron/scan manually."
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

      <section aria-labelledby="stalled">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="stalled" className="flex items-center gap-2 text-lg font-semibold">
            <AlertCircle aria-hidden="true" className="h-5 w-5" />
            Stalled deals
          </h2>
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
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{brief.eventTitle}</CardTitle>
        <CardDescription className="flex items-center gap-1">
          <Clock aria-hidden="true" className="h-3 w-3" />
          {start.toLocaleString(undefined, {
            weekday: "short",
            hour: "numeric",
            minute: "2-digit",
            month: "short",
            day: "numeric",
          })}
          <span aria-hidden="true">·</span>
          {dossier.prospectName}
          {dossier.companyName ? ` @ ${dossier.companyName}` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {dossier.whyNow.length > 0 && (
          <div className="text-sm">
            <span className="font-medium">Why now:</span>{" "}
            <span className="text-[color:var(--color-muted-foreground)]">
              {dossier.whyNow[0]?.signal}
            </span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {brief.emailed ? (
            <Badge variant="success">Emailed</Badge>
          ) : (
            <Badge variant="secondary">Pending email</Badge>
          )}
          <Badge variant="outline">{dossier.talkingPoints.length} talking points</Badge>
        </div>
        <Link
          href={
            isDemo
              ? `/brief/${brief.eventId}?demo=1`
              : `/brief/${brief.eventId}`
          }
          className="inline-flex items-center gap-1 text-sm font-medium text-[color:var(--color-accent)] hover:underline"
        >
          Open brief <ArrowRight aria-hidden="true" className="h-3 w-3" />
        </Link>
      </CardContent>
    </Card>
  );
}

function StalledCard({ plan }: { plan: CadencePlan }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{plan.prospectName}</span>
            <Badge variant={plan.shouldBreakUp ? "danger" : "warning"}>
              {plan.daysSinceLastReply} days idle
            </Badge>
            <Badge variant="outline">{plan.recommendedNextTouch.tone.replace("_", " ")}</Badge>
          </div>
          <p className="mt-1 truncate text-sm text-[color:var(--color-muted-foreground)]">
            {plan.recommendedNextTouch.rationale}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-[color:var(--color-muted-foreground)]">
            <Mail className="mr-1 inline h-3 w-3" aria-hidden="true" />
            {new Date(plan.recommendedNextTouch.when).toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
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
