import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { generateDossier } from "@/lib/orchestrators/research";
import { ResearchRequestSchema } from "@/lib/schemas";
import { demo, demoEnabled } from "@/lib/demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const isDemo = demoEnabled(req.nextUrl.searchParams);

  if (!isDemo) {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ResearchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (isDemo) {
    const dossier = await demo.sampleDossier();
    return NextResponse.json(
      { dossier },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const dossier = await generateDossier({ query: parsed.data.query });
    return NextResponse.json(
      { dossier },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
