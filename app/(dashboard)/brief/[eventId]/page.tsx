import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ListChecks, Target, Building2, Clock } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DossierCard } from "@/components/DossierCard";
import { VoiceBriefPlayer } from "@/components/VoiceBriefPlayer";
import { auth } from "@/auth";
import { briefs } from "@/lib/firestore";
import { demo, demoEnabled } from "@/lib/demo";
import type { MeetingBrief } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function BriefPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  const { eventId } = await params;
  const sp = await searchParams;
  const isDemo = demoEnabled(sp);

  let brief: MeetingBrief | null = null;
  if (isDemo) {
    const list = await demo.briefs();
    brief = list.find((b) => b.eventId === eventId) ?? null;
  } else {
    const session = await auth();
    if (!session?.user?.email) {
      return notFound();
    }
    brief = await briefs.get(session.user.email, eventId);
  }

  if (!brief) return notFound();

  const audioHref = isDemo
    ? `/api/brief/${eventId}/audio?demo=1`
    : `/api/brief/${eventId}/audio`;
  const dashboardHref = isDemo ? "/dashboard?demo=1" : "/dashboard";

  return (
    <article className="space-y-6">
      <Link
        href={dashboardHref}
        className="inline-flex items-center gap-1.5 text-sm text-[color:var(--color-muted-foreground)] transition-colors hover:text-[color:var(--color-foreground)]"
      >
        <ArrowLeft className="h-3 w-3" aria-hidden="true" />
        Back to dashboard
      </Link>

      {/* Hero header */}
      <header className="rounded-3xl border border-[color:var(--color-border)] bg-white p-8 shadow-soft">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs text-[color:var(--color-muted-foreground)]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {new Date(brief.eventStart).toLocaleString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
            <span aria-hidden="true">·</span>
            <Building2 className="h-3 w-3" aria-hidden="true" />
            {brief.dossier.companyName}
          </div>
          <h1 className="font-display text-[clamp(1.875rem,3.5vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.025em]">
            {brief.eventTitle}
          </h1>
          <p className="text-[color:var(--color-muted-foreground)]">
            With <span className="text-[color:var(--color-foreground)]">{brief.dossier.prospectName}</span>
            {brief.dossier.prospectRole ? ` (${brief.dossier.prospectRole})` : ""}
          </p>
        </div>
      </header>

      {/* Voice brief player */}
      <VoiceBriefPlayer audioHref={audioHref} />

      {/* Goal + agenda + risk */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-[color:var(--color-accent)]" aria-hidden="true" />
              Meeting goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{brief.meetingGoal}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="h-4 w-4 text-[color:var(--color-accent)]" aria-hidden="true" />
              Agenda
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-1.5 text-sm">
              {brief.recommendedAgenda.map((item, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-xs text-[color:var(--color-muted-foreground)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {brief.riskFlags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Risk flags</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {brief.riskFlags.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Badge variant="warning" className="mt-0.5 shrink-0">⚠</Badge>
                  {r}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <DossierCard dossier={brief.dossier} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Full brief (Markdown)</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <ReactMarkdown>{brief.briefMarkdown}</ReactMarkdown>
        </CardContent>
      </Card>
    </article>
  );
}
