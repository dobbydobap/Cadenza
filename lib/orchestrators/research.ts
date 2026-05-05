import { synthesize } from "@/lib/gemini";
import { search, searchWhyNow } from "@/lib/search";
import { dossiers } from "@/lib/firestore";
import { DossierSchema, type Dossier } from "@/lib/schemas";
import {
  RESEARCH_SYSTEM,
  RESEARCH_RESPONSE_SCHEMA,
  buildResearchPrompt,
} from "@/lib/prompts/researchDossier";

/**
 * Generate (or fetch from cache) a prospect dossier.
 * - `query` can be a LinkedIn URL, a company domain, or a free-form "Name @ Company" string.
 * - Cached for 7 days in Firestore by a normalized cache key.
 */
export async function generateDossier(input: {
  query: string;
  prospectHint?: { name?: string; email?: string };
  /** Skip cache lookup when forced (e.g., user clicked "Refresh"). */
  force?: boolean;
}): Promise<Dossier> {
  const { query, prospectHint, force = false } = input;
  const cacheKey = normalizeCacheKey(query, prospectHint);

  if (!force) {
    try {
      const cached = await dossiers.get(cacheKey);
      if (cached) return cached;
    } catch {
      // Firestore not available locally — continue without cache.
    }
  }

  const companyHint = guessCompanyName(query, prospectHint);

  // Run two searches in parallel: general profile + Why-now signals
  const [profileResults, whyNowResults] = await Promise.all([
    search(query, { num: 6 }).catch(() => []),
    companyHint
      ? searchWhyNow(companyHint).catch(() => [])
      : Promise.resolve([]),
  ]);

  const allCitations = dedupeByUrl([...profileResults, ...whyNowResults]).slice(
    0,
    12,
  );

  const dossier = await synthesize({
    systemInstruction: RESEARCH_SYSTEM,
    prompt: buildResearchPrompt({
      query,
      prospectHint,
      searchResults: allCitations,
    }),
    responseSchema: RESEARCH_RESPONSE_SCHEMA,
    validator: DossierSchema,
    maxOutputTokens: 4096,
  });

  const stamped = { ...dossier, generatedAt: new Date().toISOString() };

  // Best-effort cache write
  try {
    await dossiers.set(cacheKey, stamped);
  } catch {
    /* ignore */
  }

  return stamped;
}

function normalizeCacheKey(
  query: string,
  hint?: { name?: string; email?: string },
): string {
  const base = (hint?.email ?? query).trim().toLowerCase();
  return base.replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

function guessCompanyName(
  query: string,
  hint?: { name?: string; email?: string },
): string | null {
  if (hint?.email) {
    const domain = hint.email.split("@")[1] ?? "";
    return domain.split(".")[0] ?? null;
  }
  // Try to parse a domain from the query itself
  const domainMatch = query.match(/([a-z0-9-]+)\.[a-z]{2,}/i);
  if (domainMatch) return domainMatch[1] ?? null;
  // "Name @ Company" pattern
  const atMatch = query.match(/@\s*(.+)$/);
  if (atMatch) return atMatch[1]?.trim() ?? null;
  return null;
}

function dedupeByUrl<T extends { url: string }>(arr: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of arr) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
  }
  return out;
}
