"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DossierCard } from "@/components/DossierCard";
import { useSearchParams } from "next/navigation";
import type { Dossier } from "@/lib/schemas";

export default function ResearchPage() {
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "1";
  const initial = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initial);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-run if ?q= is present
  useEffect(() => {
    if (initial) void runResearch(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runResearch(q: string) {
    setLoading(true);
    setError(null);
    setDossier(null);
    try {
      const url = isDemo ? "/api/research?demo=1" : "/api/research";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? `Request failed with ${res.status}`);
      }
      const data = (await res.json()) as { dossier: Dossier };
      setDossier(data.dossier);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    void runResearch(query.trim());
  }

  return (
    <div className="space-y-8">
      <header>
        <span className="inline-flex items-center rounded-full border border-[color:var(--color-border)] bg-[color:var(--color-card)] px-3 py-1 text-xs font-medium text-[color:var(--color-foreground)] shadow-soft">
          On-demand research
        </span>
        <h1 className="font-display mt-4 text-[clamp(2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.025em]">
          <span className="text-[color:var(--color-foreground)]">Research any prospect</span>
          <br />
          <span className="text-soft">in 10 seconds.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[color:var(--color-muted-foreground)]">
          Paste a LinkedIn URL, a company domain, or "Name @ Company" — Cadenza
          grounds the dossier in cited sources from Google Search and tags every
          claim with a confidence score.
        </p>
      </header>

      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <form
            onSubmit={onSubmit}
            className="flex flex-col gap-3 sm:flex-row"
            aria-label="Research a prospect"
          >
            <label htmlFor="research-query" className="sr-only">
              Research query
            </label>
            <Input
              id="research-query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="https://linkedin.com/in/priya-shah  ·  acmerobotics.io  ·  Priya Shah @ Acme"
              disabled={loading}
              autoComplete="off"
              aria-describedby="research-help"
              className="h-11 text-sm"
            />
            <Button
              type="submit"
              size="lg"
              disabled={loading || !query.trim()}
              className="bg-gradient-brand text-white shadow-glow hover:opacity-95"
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Researching…
                </>
              ) : (
                <>
                  <Sparkles aria-hidden="true" />
                  Research
                </>
              )}
            </Button>
          </form>
          <p id="research-help" className="mt-2 text-xs text-[color:var(--color-muted-foreground)]">
            {isDemo
              ? "Demo Mode — returns a pre-baked dossier in ~150 ms."
              : "First call: 6–10 seconds. Cached for 7 days per prospect."}
          </p>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-[color:var(--color-destructive)]/40">
          <CardContent className="py-4 text-sm text-[color:var(--color-destructive)]">
            <strong>Error:</strong> {error}
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="shimmer h-24 rounded-lg" />
          ))}
        </div>
      )}

      {dossier && <DossierCard dossier={dossier} />}

      {!dossier && !loading && !error && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <Search className="h-8 w-8 text-[color:var(--color-muted-foreground)]" aria-hidden="true" />
            <p className="font-medium">No research yet</p>
            <p className="max-w-sm text-sm text-[color:var(--color-muted-foreground)]">
              Type a query above. Try{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("acmerobotics.io");
                  void runResearch("acmerobotics.io");
                }}
                className="text-[color:var(--color-accent)] underline-offset-2 hover:underline"
              >
                acmerobotics.io
              </button>{" "}
              or{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("Priya Shah @ Acme Robotics");
                  void runResearch("Priya Shah @ Acme Robotics");
                }}
                className="text-[color:var(--color-accent)] underline-offset-2 hover:underline"
              >
                Priya Shah @ Acme Robotics
              </button>
              .
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
