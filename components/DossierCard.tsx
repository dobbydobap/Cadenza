import { ExternalLink, Target, AlertTriangle, MessageSquareQuote } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Dossier } from "@/lib/schemas";

const CATEGORY_LABELS: Record<string, string> = {
  funding: "Funding",
  hiring: "Hiring",
  exec_change: "Exec change",
  product_launch: "Product",
  press: "Press",
  social: "Social",
  competitor: "Competitor",
  other: "Signal",
};

const CATEGORY_VARIANTS: Record<string, "default" | "info" | "warning" | "success"> = {
  funding: "success",
  hiring: "info",
  exec_change: "info",
  product_launch: "info",
  press: "default",
  social: "default",
  competitor: "warning",
  other: "default",
};

export function DossierCard({ dossier }: { dossier: Dossier }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">{dossier.prospectName}</CardTitle>
              <CardDescription className="mt-1">
                {[dossier.prospectRole, dossier.companyName].filter(Boolean).join(" · ")}
                {dossier.industry ? ` · ${dossier.industry}` : ""}
                {dossier.companySizeEstimate ? ` · ${dossier.companySizeEstimate}` : ""}
              </CardDescription>
            </div>
            {dossier.companyDomain && (
              <a
                href={`https://${dossier.companyDomain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[color:var(--color-muted-foreground)] hover:underline"
                aria-label={`Open ${dossier.companyDomain} in a new tab`}
              >
                {dossier.companyDomain}
                <ExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{dossier.summary}</p>
        </CardContent>
      </Card>

      {dossier.whyNow.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target aria-hidden="true" className="h-4 w-4" />
              Why now? — buying signals
            </CardTitle>
            <CardDescription>
              Each claim is grounded in a real source you can click.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dossier.whyNow.map((s, i) => (
              <div key={i} className="border-l-2 border-[color:var(--color-accent)] pl-4">
                <div className="mb-1 flex items-center gap-2">
                  <Badge variant={CATEGORY_VARIANTS[s.category] ?? "default"}>
                    {CATEGORY_LABELS[s.category] ?? s.category}
                  </Badge>
                  <ConfidenceMeter value={s.confidence} />
                </div>
                <p className="text-sm">{s.signal}</p>
                <a
                  href={s.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs text-[color:var(--color-muted-foreground)] hover:underline"
                >
                  {s.source.title}
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Talking points</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-inside list-disc space-y-2 text-sm">
              {dossier.talkingPoints.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle aria-hidden="true" className="h-4 w-4" />
              Likely objections
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {dossier.likelyObjections.length === 0 ? (
              <p className="text-[color:var(--color-muted-foreground)]">
                No specific objections surfaced from the research.
              </p>
            ) : (
              dossier.likelyObjections.map((o, i) => (
                <div key={i}>
                  <p className="font-medium">{o.objection}</p>
                  <p className="mt-1 text-[color:var(--color-muted-foreground)]">
                    → {o.suggestedResponse}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquareQuote aria-hidden="true" className="h-4 w-4" />
            Recommended opener
          </CardTitle>
        </CardHeader>
        <CardContent>
          <blockquote className="border-l-4 border-[color:var(--color-accent)] pl-4 italic">
            {dossier.recommendedOpener}
          </blockquote>
        </CardContent>
      </Card>
    </div>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const variant: "success" | "warning" | "danger" =
    pct >= 80 ? "success" : pct >= 60 ? "warning" : "danger";
  return (
    <Badge
      variant={variant}
      aria-label={`Confidence ${pct} percent`}
      title={`Confidence: ${pct}%`}
    >
      {pct}% confidence
    </Badge>
  );
}
