import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { DossierSchema, MeetingBriefSchema, ReplyAnalysisSchema, CadencePlanSchema } from "@/lib/schemas";

beforeAll(() => {
  process.env.DEMO_MODE_ENABLED = "true";
});

afterAll(() => {
  vi.resetModules();
});

describe("Demo fixtures conform to schemas", () => {
  it("briefs.json", async () => {
    const { demo } = await import("@/lib/demo");
    const briefs = await demo.briefs();
    expect(briefs.length).toBeGreaterThan(0);
    for (const b of briefs) {
      const parsed = MeetingBriefSchema.safeParse(b);
      if (!parsed.success) {
        throw new Error(JSON.stringify(parsed.error.issues, null, 2));
      }
    }
  });

  it("analyses.json", async () => {
    const { demo } = await import("@/lib/demo");
    const analyses = await demo.analyses();
    expect(analyses.length).toBeGreaterThan(0);
    for (const a of analyses) {
      const parsed = ReplyAnalysisSchema.safeParse(a);
      if (!parsed.success) {
        throw new Error(JSON.stringify(parsed.error.issues, null, 2));
      }
    }
  });

  it("stalled.json", async () => {
    const { demo } = await import("@/lib/demo");
    const stalled = await demo.stalled();
    expect(stalled.length).toBeGreaterThan(0);
    for (const s of stalled) {
      const parsed = CadencePlanSchema.safeParse(s);
      if (!parsed.success) {
        throw new Error(JSON.stringify(parsed.error.issues, null, 2));
      }
    }
  });

  it("sample dossier conforms", async () => {
    const { demo } = await import("@/lib/demo");
    const dossier = await demo.sampleDossier();
    const parsed = DossierSchema.safeParse(dossier);
    if (!parsed.success) {
      throw new Error(JSON.stringify(parsed.error.issues, null, 2));
    }
  });
});

describe("demoEnabled", () => {
  it("respects the DEMO_MODE_ENABLED env var", async () => {
    process.env.DEMO_MODE_ENABLED = "false";
    vi.resetModules();
    const { demoEnabled } = await import("@/lib/demo");
    expect(demoEnabled(new URLSearchParams("demo=1"))).toBe(false);
  });

  it("returns true when env=true and demo=1", async () => {
    process.env.DEMO_MODE_ENABLED = "true";
    vi.resetModules();
    const { demoEnabled } = await import("@/lib/demo");
    expect(demoEnabled(new URLSearchParams("demo=1"))).toBe(true);
    expect(demoEnabled(new URLSearchParams("demo=0"))).toBe(false);
  });
});
