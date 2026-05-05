import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Headphones } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DossierCard } from "@/components/DossierCard";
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
        className="inline-flex items-center gap-1 text-sm text-[color:var(--color-muted-foreground)] hover:underline"
      >
        <ArrowLeft className="h-3 w-3" aria-hidden="true" />
        Dashboard
      </Link>

      <header>
        <h1 className="text-2xl font-bold tracking-tight">{brief.eventTitle}</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Meeting at{" "}
          {new Date(brief.eventStart).toLocaleString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
          {" · "}
          With {brief.dossier.prospectName} ({brief.dossier.companyName})
        </p>
      </header>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-base">🎯 Meeting goal</CardTitle>
            <Button asChild variant="outline" size="sm">
              <a href={audioHref} aria-label="Listen to brief">
                <Headphones aria-hidden="true" />
                Listen on the way
              </a>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">{brief.meetingGoal}</p>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              Recommended agenda
            </p>
            <ol className="list-inside list-decimal space-y-1 text-sm">
              {brief.recommendedAgenda.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </div>
          {brief.riskFlags.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                Risk flags
              </p>
              <ul className="space-y-1 text-sm">
                {brief.riskFlags.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Badge variant="warning" className="mt-0.5 shrink-0">⚠</Badge>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <DossierCard dossier={brief.dossier} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Full brief (Markdown)</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown>{brief.briefMarkdown}</ReactMarkdown>
        </CardContent>
      </Card>
    </article>
  );
}
