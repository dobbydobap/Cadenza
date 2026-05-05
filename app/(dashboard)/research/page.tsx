"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DossierCard } from "@/components/DossierCard";
import { useSearchParams } from "next/navigation";
import type { Dossier } from "@/lib/schemas";

export default function ResearchPage() {
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "1";

  const [query, setQuery] = useState("");
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setDossier(null);
    try {
      const url = isDemo ? "/api/research?demo=1" : "/api/research";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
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

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Prospect research</h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Paste a LinkedIn URL, a company domain, or "Name @ Company" — we'll
          ground the dossier in cited sources from Google Search.
        </p>
      </header>

      <Card>
        <CardContent className="p-6">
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
            />
            <Button type="submit" disabled={loading || !query.trim()}>
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="animate-spin" />
                  Researching…
                </>
              ) : (
                <>
                  <Search aria-hidden="true" />
                  Research
                </>
              )}
            </Button>
          </form>
          <p id="research-help" className="mt-2 text-xs text-[color:var(--color-muted-foreground)]">
            {isDemo
              ? "Demo Mode — returns a pre-baked dossier in ~150ms."
              : "First call: ~6–10 seconds. Cached for 7 days per prospect."}
          </p>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-[color:var(--color-destructive)]">
          <CardContent className="py-4 text-sm text-[color:var(--color-destructive)]">
            <strong>Error:</strong> {error}
          </CardContent>
        </Card>
      )}

      {dossier && <DossierCard dossier={dossier} />}
    </div>
  );
}
