import { Target, AlertTriangle, MessageSquareQuote, Building2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfidenceRing } from "@/components/ConfidenceRing";
import { SourceChip } from "@/components/SourceChip";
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
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-start gap-4">
            <CompanyAvatar name={dossier.companyName} domain={dossier.companyDomain ?? undefined} />
            <div className="min-w-0 flex-1">
              <CardTitle className="font-display text-2xl">{dossier.prospectName}</CardTitle>
              <CardDescription className="mt-1">
                {[dossier.prospectRole, dossier.companyName].filter(Boolean).join(" · ")}
                {dossier.industry ? ` · ${dossier.industry}` : ""}
                {dossier.companySizeEstimate ? ` · ${dossier.companySizeEstimate}` : ""}
              </CardDescription>
            </div>
            {dossier.companyDomain && (
              <SourceChip url={`https://${dossier.companyDomain}`} />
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
              <Target aria-hidden="true" className="h-4 w-4 text-[color:var(--color-accent)]" />
              Why now? — buying signals
            </CardTitle>
            <CardDescription>
              Each claim is grounded in a real source you can click.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {dossier.whyNow.map((s, i) => (
              <div key={i} className="flex gap-4">
                <ConfidenceRing value={s.confidence} size={48} strokeWidth={4} />
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Badge variant={CATEGORY_VARIANTS[s.category] ?? "default"}>
                      {CATEGORY_LABELS[s.category] ?? s.category}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed">{s.signal}</p>
                  <div className="mt-2">
                    <SourceChip url={s.source.url} title={s.source.title} />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Talking points</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {dossier.talkingPoints.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[color:var(--color-accent)]"
                  />
                  {t}
                </li>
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

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquareQuote aria-hidden="true" className="h-4 w-4 text-[color:var(--color-accent)]" />
            Recommended opener
          </CardTitle>
        </CardHeader>
        <CardContent>
          <blockquote className="relative rounded-xl border-l-4 border-[color:var(--color-accent)] bg-[color:var(--color-muted)]/30 p-5 italic">
            "{dossier.recommendedOpener}"
          </blockquote>
        </CardContent>
      </Card>
    </div>
  );
}

function CompanyAvatar({ name, domain }: { name: string; domain?: string }) {
  if (domain) {
    const favicon = `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`;
    return (
      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-muted)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={favicon}
          alt=""
          width={32}
          height={32}
          className="rounded-md"
          loading="lazy"
        />
      </div>
    );
  }
  // Gradient avatar from initials
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = (name.charCodeAt(0) * 11) % 360;
  return (
    <div
      className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-sm font-semibold text-white"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%) 0%, hsl(${(hue + 60) % 360} 70% 50%) 100%)`,
      }}
      aria-hidden="true"
    >
      {initials || <Building2 className="h-5 w-5" />}
    </div>
  );
}
