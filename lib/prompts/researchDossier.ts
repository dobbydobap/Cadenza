import type { Citation } from "@/lib/schemas";

export const RESEARCH_SYSTEM = `You are an expert B2B sales research analyst.
- Output strictly valid JSON conforming to the schema.
- Never invent facts. If a claim cannot be supported by the provided sources, omit it.
- Cite a source for every "Why now?" signal. The source URL must come from the provided list.
- Talking points must be specific, not generic. Bad: "scale operations". Good: "ship the new EU data residency feature their CFO mentioned on the Q1 call."
- Likely objections must be ones THIS company would actually have, not generic SaaS objections.
- The recommended opener must reference one specific, verifiable fact from the dossier in under 25 words.
- Confidence is a calibrated probability (0–1) that the signal is current and relevant.`;

export const RESEARCH_RESPONSE_SCHEMA = {
  type: "object",
  required: [
    "prospectName",
    "companyName",
    "summary",
    "whyNow",
    "talkingPoints",
    "likelyObjections",
    "recommendedOpener",
  ],
  properties: {
    prospectName: { type: "string" },
    prospectRole: { type: "string", nullable: true },
    companyName: { type: "string" },
    companyDomain: { type: "string", nullable: true },
    industry: { type: "string", nullable: true },
    companySizeEstimate: {
      type: "string",
      enum: ["1-10", "11-50", "51-200", "201-1000", "1001-5000", "5000+"],
      nullable: true,
    },
    summary: { type: "string" },
    whyNow: {
      type: "array",
      maxItems: 5,
      items: {
        type: "object",
        required: ["signal", "category", "confidence", "source"],
        properties: {
          signal: { type: "string" },
          category: {
            type: "string",
            enum: [
              "funding",
              "hiring",
              "exec_change",
              "product_launch",
              "press",
              "social",
              "competitor",
              "other",
            ],
          },
          confidence: { type: "number" },
          source: {
            type: "object",
            required: ["url", "title"],
            properties: {
              url: { type: "string" },
              title: { type: "string" },
              snippet: { type: "string" },
            },
          },
        },
      },
    },
    talkingPoints: {
      type: "array",
      minItems: 1,
      maxItems: 7,
      items: { type: "string" },
    },
    likelyObjections: {
      type: "array",
      maxItems: 5,
      items: {
        type: "object",
        required: ["objection", "suggestedResponse"],
        properties: {
          objection: { type: "string" },
          suggestedResponse: { type: "string" },
        },
      },
    },
    recommendedOpener: { type: "string" },
  },
};

export function buildResearchPrompt(input: {
  query: string;
  prospectHint?: { name?: string; email?: string };
  searchResults: Citation[];
}): string {
  const { query, prospectHint, searchResults } = input;
  const citationsBlock = searchResults
    .map(
      (c, i) =>
        `[${i + 1}] ${c.title}\nURL: ${c.url}\nSnippet: ${c.snippet ?? ""}\n`,
    )
    .join("\n");

  return `## Task
Generate a sales research dossier for the following target.

## Target
${query}
${prospectHint?.name ? `Hint — name: ${prospectHint.name}` : ""}
${prospectHint?.email ? `Hint — email: ${prospectHint.email}` : ""}

## Available sources (cite by URL only)
${citationsBlock || "(no fresh sources — answer conservatively)"}

## Output requirements
- Use ONLY the URLs above for "source" fields. Do not invent URLs.
- If a section can't be filled credibly, return empty arrays — never make things up.
- "summary" is 2–3 sentences max.
- "recommendedOpener" must reference one specific fact from the sources.
`;
}
