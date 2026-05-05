import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { sendReply } from "@/lib/gmail";
import { SendReplyRequestSchema } from "@/lib/schemas";
import { demoEnabled } from "@/lib/demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (demoEnabled(req.nextUrl.searchParams)) {
    return NextResponse.json(
      { error: "Sending is disabled in Demo Mode." },
      { status: 403 },
    );
  }

  const session = await auth();
  if (!session?.user?.email || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = SendReplyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const messageId = await sendReply(
      session.accessToken,
      parsed.data.threadId,
      parsed.data.draftBody,
      parsed.data.draftSubject,
    );
    return NextResponse.json({ messageId, success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Send failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
