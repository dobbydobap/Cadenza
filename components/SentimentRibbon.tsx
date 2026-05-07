/**
 * Vertical color ribbon for thread cards. Reads sentiment + intent at a glance.
 *
 * - Sentiment drives the color band (3px wide left ribbon)
 * - Intent overlays a small icon hint on top of the ribbon
 */
export function SentimentRibbon({
  sentiment,
  intent,
}: {
  sentiment: "positive" | "neutral" | "negative";
  intent:
    | "interested"
    | "objecting"
    | "stalling"
    | "buying"
    | "not_a_fit"
    | "out_of_office"
    | "unsubscribe";
}) {
  const sentimentColor: Record<typeof sentiment, string> = {
    positive: "linear-gradient(180deg, hsl(150 70% 55%) 0%, hsl(170 65% 50%) 100%)",
    neutral: "linear-gradient(180deg, hsl(40 95% 60%) 0%, hsl(35 90% 55%) 100%)",
    negative: "linear-gradient(180deg, hsl(0 80% 65%) 0%, hsl(350 70% 55%) 100%)",
  };

  const buying = intent === "buying";
  const breakup = intent === "not_a_fit" || intent === "unsubscribe";

  return (
    <div
      role="img"
      aria-label={`${sentiment} sentiment, ${intent.replace("_", " ")} intent`}
      className="absolute inset-y-0 left-0 w-1 overflow-hidden rounded-l-[inherit]"
      style={{ background: sentimentColor[sentiment] }}
    >
      {(buying || breakup) && (
        <span
          className="absolute -right-1 top-3 inline-block h-2.5 w-2.5 rounded-full ring-2 ring-[color:var(--color-card)]"
          style={{
            background: buying
              ? "hsl(150 70% 55%)"
              : "hsl(0 80% 65%)",
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
