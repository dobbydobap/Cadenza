import { auth } from "@/auth";
import { Card, CardContent } from "@/components/ui/card";
import { ThreadAnalysisCard } from "@/components/ThreadAnalysisCard";
import { listRecentThreads, getThreadMessages } from "@/lib/gmail";
import { analyzeThread } from "@/lib/orchestrators/replyAnalysis";
import { demo, demoEnabled } from "@/lib/demo";
import { InboxClientWrapper } from "./inbox-client";
import type { GmailThreadLite } from "@/lib/gmail";
import type { ReplyAnalysis } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const sp = await searchParams;
  const isDemo = demoEnabled(sp);

  let threadsWithAnalyses: { thread: GmailThreadLite; analysis: ReplyAnalysis }[] = [];

  if (isDemo) {
    const [threads, analyses] = await Promise.all([demo.threads(), demo.analyses()]);
    threadsWithAnalyses = threads
      .map((t) => {
        const a = analyses.find((x) => x.threadId === t.id);
        return a ? { thread: t, analysis: a } : null;
      })
      .filter((x): x is { thread: GmailThreadLite; analysis: ReplyAnalysis } => !!x);
  } else {
    const session = await auth();
    if (session?.user?.email && session.accessToken) {
      const threads = await listRecentThreads(
        session.accessToken,
        session.user.email,
        14,
        10,
      ).catch(() => []);
      // For each prospect thread, lazily analyze. Cap at 5 to keep load < 10s.
      const top = threads.slice(0, 5);
      const analyzed = await Promise.all(
        top.map(async (t) => {
          try {
            const messages = await getThreadMessages(session.accessToken!, t.id);
            const analysis = await analyzeThread({
              userEmail: session.user!.email!,
              userName: session.user!.name ?? undefined,
              threadId: t.id,
              messages,
            });
            return { thread: t, analysis };
          } catch {
            return null;
          }
        }),
      );
      threadsWithAnalyses = analyzed.filter(
        (x): x is { thread: GmailThreadLite; analysis: ReplyAnalysis } => !!x,
      );
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Inbox</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Prospect threads ranked by buying intent. Each comes with 2–3 ready-to-send replies and
          the bad version most reps would write.
        </p>
      </header>

      {threadsWithAnalyses.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="font-medium">No prospect threads in the last 14 days.</p>
            <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
              {isDemo
                ? "Demo data should populate this."
                : "Replies from internal teammates and noise domains are filtered out automatically."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <InboxClientWrapper items={threadsWithAnalyses} isDemo={isDemo} />
      )}
    </div>
  );
}

export { ThreadAnalysisCard };
