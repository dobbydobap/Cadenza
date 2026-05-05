import { promises as fs } from "node:fs";
import path from "node:path";
import { env } from "@/lib/env";
import type {
  MeetingBrief,
  CadencePlan,
  Dossier,
  ReplyAnalysis,
} from "@/lib/schemas";
import type { CalendarEventLite } from "@/lib/calendar";
import type { GmailThreadLite } from "@/lib/gmail";

/**
 * Demo Mode — judges who can't grant OAuth append `?demo=1` and see the full
 * flow on seeded fixtures stored in /fixtures.
 */

const FIXTURES_DIR = path.join(process.cwd(), "fixtures");

async function readJson<T>(filename: string): Promise<T> {
  const raw = await fs.readFile(path.join(FIXTURES_DIR, filename), "utf-8");
  return JSON.parse(raw) as T;
}

export function demoEnabled(searchParams?: URLSearchParams | { demo?: string }): boolean {
  if (!env.DEMO_MODE_ENABLED) return false;
  if (!searchParams) return false;
  if (searchParams instanceof URLSearchParams) {
    return searchParams.get("demo") === "1";
  }
  return searchParams.demo === "1";
}

export const demo = {
  async events(): Promise<CalendarEventLite[]> {
    return readJson<CalendarEventLite[]>("events.json");
  },
  async briefs(): Promise<MeetingBrief[]> {
    return readJson<MeetingBrief[]>("briefs.json");
  },
  async threads(): Promise<GmailThreadLite[]> {
    return readJson<GmailThreadLite[]>("threads.json");
  },
  async stalled(): Promise<CadencePlan[]> {
    return readJson<CadencePlan[]>("stalled.json");
  },
  async analyses(): Promise<ReplyAnalysis[]> {
    return readJson<ReplyAnalysis[]>("analyses.json");
  },
  async analysisFor(threadId: string): Promise<ReplyAnalysis | null> {
    const all = await readJson<ReplyAnalysis[]>("analyses.json");
    return all.find((a) => a.threadId === threadId) ?? null;
  },
  /** A fully realized dossier for the on-demand /research page when in demo. */
  async sampleDossier(): Promise<Dossier> {
    const briefs = await readJson<MeetingBrief[]>("briefs.json");
    const first = briefs[0];
    if (!first) throw new Error("No demo briefs available");
    return first.dossier;
  },
};
