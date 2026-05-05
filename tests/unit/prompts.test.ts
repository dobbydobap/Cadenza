import { describe, it, expect } from "vitest";
import { buildResearchPrompt } from "@/lib/prompts/researchDossier";
import { buildReplyPrompt } from "@/lib/prompts/replyAnalysis";
import { buildCadencePrompt } from "@/lib/prompts/cadencePlanner";
import { buildBriefPrompt } from "@/lib/prompts/meetingBrief";

const SAMPLE_DOSSIER = {
  prospectName: "Priya Shah",
  prospectRole: "VP Ops",
  companyName: "Acme",
  companyDomain: "acme.io",
  industry: "Robotics",
  companySizeEstimate: "201-1000" as const,
  summary: "Acme builds warehouse robots.",
  whyNow: [],
  talkingPoints: ["Series C reference"],
  likelyObjections: [],
  recommendedOpener: "Saw the Series C — congrats.",
};

describe("buildResearchPrompt", () => {
  it("embeds the query and source citations with stable order", () => {
    const prompt = buildResearchPrompt({
      query: "priya@acme.io",
      searchResults: [
        { url: "https://a.com", title: "First", snippet: "snip" },
        { url: "https://b.com", title: "Second", snippet: "snip2" },
      ],
    });
    expect(prompt).toContain("priya@acme.io");
    expect(prompt).toContain("[1] First");
    expect(prompt).toContain("URL: https://a.com");
    expect(prompt).toContain("[2] Second");
    expect(prompt.indexOf("[1]")).toBeLessThan(prompt.indexOf("[2]"));
  });

  it("handles empty source list gracefully", () => {
    const prompt = buildResearchPrompt({
      query: "acme.io",
      searchResults: [],
    });
    expect(prompt).toContain("(no fresh sources");
  });
});

describe("buildReplyPrompt", () => {
  it("includes thread id and message dates", () => {
    const prompt = buildReplyPrompt({
      threadId: "t-123",
      messages: [
        {
          id: "m1",
          fromEmail: "x@y.com",
          fromName: "X",
          toEmails: ["me@me.com"],
          date: "Wed, 1 May 2026 10:00:00 +0000",
          bodyText: "Hello there.",
        },
      ],
    });
    expect(prompt).toContain("t-123");
    expect(prompt).toContain("x@y.com");
    expect(prompt).toContain("Wed, 1 May 2026");
  });
});

describe("buildCadencePrompt", () => {
  it("includes days idle + today's date", () => {
    const prompt = buildCadencePrompt({
      threadId: "t",
      prospectName: "Priya",
      daysSinceLastReply: 14,
      messages: [],
      todayIso: "2026-05-08T00:00:00.000Z",
    });
    expect(prompt).toContain("Days since last reply: 14");
    expect(prompt).toContain("2026-05-08");
  });
});

describe("buildBriefPrompt", () => {
  it("forces dossier passthrough by stringifying it in the prompt", () => {
    const prompt = buildBriefPrompt({
      event: {
        id: "e1",
        summary: "Discovery — Acme",
        start: "2026-05-08T10:00:00Z",
        end: "2026-05-08T10:30:00Z",
        externalAttendees: [{ email: "priya@acme.io", name: "Priya" }],
        organizerEmail: "you@you.com",
        description: "Intro call",
        hangoutLink: null,
      },
      attendeeEmail: "priya@acme.io",
      dossier: SAMPLE_DOSSIER,
    });
    expect(prompt).toContain("Discovery — Acme");
    expect(prompt).toContain('"prospectName": "Priya Shah"');
    expect(prompt).toMatch(/dossier above, copied verbatim/);
  });
});
