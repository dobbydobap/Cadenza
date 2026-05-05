import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { analyzeThread } from "@/lib/orchestrators/replyAnalysis";
import { getThreadMessages } from "@/lib/gmail";
import { demo, demoEnabled } from "@/lib/demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RequestSchema = z.object({
  threadId: z.string().min(1),
  force: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const isDemo = demoEnabled(req.nextUrl.searchParams);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (isDemo) {
    const analysis = await demo.analysisFor(parsed.data.threadId);
    if (!analysis) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ analysis });
  }

  const session = await auth();
  if (!session?.user?.email || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const messages = await getThreadMessages(
      session.accessToken,
      parsed.data.threadId,
    );
    const analysis = await analyzeThread({
      userEmail: session.user.email,
      userName: session.user.name ?? undefined,
      threadId: parsed.data.threadId,
      messages,
      force: parsed.data.force,
    });
    return NextResponse.json({ analysis });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
