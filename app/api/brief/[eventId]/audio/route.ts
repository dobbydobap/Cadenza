import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { briefs } from "@/lib/firestore";
import { demo, demoEnabled } from "@/lib/demo";
import { synthesizeBriefAudio } from "@/lib/tts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await ctx.params;
  const isDemo = demoEnabled(req.nextUrl.searchParams);

  let briefMarkdown: string | null = null;

  if (isDemo) {
    const all = await demo.briefs();
    briefMarkdown = all.find((b) => b.eventId === eventId)?.briefMarkdown ?? null;
  } else {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const brief = await briefs.get(session.user.email, eventId);
    briefMarkdown = brief?.briefMarkdown ?? null;
  }

  if (!briefMarkdown) {
    return NextResponse.json({ error: "Brief not found" }, { status: 404 });
  }

  try {
    const audio = await synthesizeBriefAudio({ text: briefMarkdown });
    return new NextResponse(audio as unknown as BodyInit, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.length),
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "TTS failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
