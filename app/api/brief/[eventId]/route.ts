import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { briefs } from "@/lib/firestore";
import { listUpcomingEvents } from "@/lib/calendar";
import { generateBriefForEvent } from "@/lib/orchestrators/brief";
import { demo, demoEnabled } from "@/lib/demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await ctx.params;
  const isDemo = demoEnabled(req.nextUrl.searchParams);

  if (isDemo) {
    const list = await demo.briefs();
    const brief = list.find((b) => b.eventId === eventId);
    if (!brief) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ brief });
  }

  const session = await auth();
  if (!session?.user?.email || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cache hit?
  const cached = await briefs.get(session.user.email, eventId).catch(() => null);
  if (cached) return NextResponse.json({ brief: cached });

  // Not cached — find the event in the next 24h and generate
  try {
    const events = await listUpcomingEvents(
      session.accessToken,
      session.user.email,
      48,
    );
    const event = events.find((e) => e.id === eventId);
    if (!event) {
      return NextResponse.json(
        { error: "Event not found in upcoming 48h" },
        { status: 404 },
      );
    }
    const brief = await generateBriefForEvent({
      userEmail: session.user.email,
      event,
    });
    return NextResponse.json({ brief });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
