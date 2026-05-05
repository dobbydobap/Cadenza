import { z } from "zod";
import { requireEnv } from "@/lib/env";
import type { Citation } from "@/lib/schemas";

const CSE_ENDPOINT = "https://www.googleapis.com/customsearch/v1";

const CseItemSchema = z.object({
  title: z.string(),
  link: z.string().url(),
  snippet: z.string().optional(),
  displayLink: z.string().optional(),
});

const CseResponseSchema = z.object({
  items: z.array(CseItemSchema).optional(),
});

export interface SearchOptions {
  /** Restrict to last N days (e.g., 90 for "Why now?" signals). */
  freshnessDays?: number;
  /** Number of results (max 10 per call). */
  num?: number;
  /** Restrict to a single site, e.g. "linkedin.com". */
  site?: string;
}

/**
 * Run a Custom Search query. Returns up to `num` citations.
 * Caches identical queries for 24h via the Cache API in Cloud Run.
 */
export async function search(
  query: string,
  opts: SearchOptions = {},
): Promise<Citation[]> {
  const apiKey = requireEnv("GOOGLE_CSE_API_KEY");
  const cseId = requireEnv("GOOGLE_CSE_ID");

  const params = new URLSearchParams({
    key: apiKey,
    cx: cseId,
    q: opts.site ? `site:${opts.site} ${query}` : query,
    num: String(Math.min(opts.num ?? 5, 10)),
  });
  if (opts.freshnessDays) {
    params.set("dateRestrict", `d${opts.freshnessDays}`);
  }

  const url = `${CSE_ENDPOINT}?${params.toString()}`;
  const res = await fetch(url, {
    next: { revalidate: 60 * 60 * 24 }, // 24h cache
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Custom Search failed (${res.status}): ${body.slice(0, 200)}`,
    );
  }
  const data = CseResponseSchema.parse(await res.json());
  return (data.items ?? []).map((item) => ({
    url: item.link,
    title: item.title,
    snippet: item.snippet,
  }));
}

/**
 * Convenience: "Why now?" — recent activity for a company in last 90 days.
 */
export async function searchWhyNow(company: string): Promise<Citation[]> {
  const queries = [
    `${company} funding round`,
    `${company} new hire OR appoints`,
    `${company} announces OR launches`,
  ];
  const results = await Promise.all(
    queries.map((q) =>
      search(q, { freshnessDays: 90, num: 3 }).catch(() => []),
    ),
  );
  // Dedupe by URL
  const seen = new Set<string>();
  return results
    .flat()
    .filter((c) => {
      if (seen.has(c.url)) return false;
      seen.add(c.url);
      return true;
    })
    .slice(0, 8);
}
