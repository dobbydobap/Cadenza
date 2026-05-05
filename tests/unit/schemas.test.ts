import { describe, it, expect } from "vitest";
import {
  DossierSchema,
  ReplyAnalysisSchema,
  CadencePlanSchema,
  MeetingBriefSchema,
  ResearchRequestSchema,
} from "@/lib/schemas";

describe("DossierSchema", () => {
  it("accepts a minimally valid dossier", () => {
    const result = DossierSchema.safeParse({
      prospectName: "Priya Shah",
      prospectRole: "VP Ops",
      companyName: "Acme",
      companyDomain: "acme.io",
      industry: "Robotics",
      companySizeEstimate: "201-1000",
      summary: "Acme builds warehouse robots.",
      whyNow: [],
      talkingPoints: ["Reference Series C"],
      likelyObjections: [],
      recommendedOpener: "Saw the Series C — congrats.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects out-of-range confidence", () => {
    const result = DossierSchema.safeParse({
      prospectName: "X",
      companyName: "Y",
      summary: "Twelve characters of summary.",
      whyNow: [
        {
          signal: "Some signal long enough to pass",
          category: "funding",
          confidence: 1.5, // out of [0,1]
          source: { url: "https://example.com", title: "T" },
        },
      ],
      talkingPoints: ["A talking point that is long enough to pass"],
      likelyObjections: [],
      recommendedOpener: "An opener that is twenty chars long ok.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid source URL", () => {
    const result = DossierSchema.safeParse({
      prospectName: "X",
      companyName: "Y",
      summary: "Twelve characters of summary.",
      whyNow: [
        {
          signal: "Some signal long enough to pass",
          category: "funding",
          confidence: 0.8,
          source: { url: "not-a-url", title: "T" },
        },
      ],
      talkingPoints: ["A talking point that is long enough to pass"],
      likelyObjections: [],
      recommendedOpener: "An opener that is twenty chars long ok.",
    });
    expect(result.success).toBe(false);
  });
});

describe("ReplyAnalysisSchema", () => {
  it("requires at least 2 good drafts", () => {
    const result = ReplyAnalysisSchema.safeParse({
      threadId: "t1",
      lastMessageSnippet: "Hello",
      sentiment: "positive",
      sentimentConfidence: 0.9,
      intent: "interested",
      intentConfidence: 0.9,
      buyingSignals: [],
      redFlags: [],
      goodDrafts: [
        {
          label: "Only one",
          body: "A draft body that is long enough.",
          predictedOutcome: "Outcome",
          toneTag: "warm",
        },
      ],
      badDraft: {
        body: "A bad draft body that is long enough",
        whyItIsBad: "Just bad",
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects unknown sentiment", () => {
    const result = ReplyAnalysisSchema.safeParse({
      threadId: "t1",
      lastMessageSnippet: "x",
      sentiment: "ecstatic",
      sentimentConfidence: 0.9,
      intent: "interested",
      intentConfidence: 0.9,
      buyingSignals: [],
      redFlags: [],
      goodDrafts: [],
      badDraft: { body: "x", whyItIsBad: "x" },
    });
    expect(result.success).toBe(false);
  });
});

describe("CadencePlanSchema", () => {
  it("validates a future-dated touch", () => {
    const result = CadencePlanSchema.safeParse({
      threadId: "t",
      prospectName: "P",
      daysSinceLastReply: 14,
      recommendedNextTouch: {
        when: "2030-05-12T14:00:00.000Z",
        channel: "email",
        tone: "direct",
        rationale: "Two-week pause warrants a clean direct ping.",
      },
      draftMessage: { body: "A short draft body of sufficient length." },
      shouldBreakUp: false,
    });
    expect(result.success).toBe(true);
  });
});

describe("ResearchRequestSchema", () => {
  it("requires at least 2 chars", () => {
    expect(ResearchRequestSchema.safeParse({ query: "a" }).success).toBe(false);
    expect(ResearchRequestSchema.safeParse({ query: "ab" }).success).toBe(true);
  });
});

describe("MeetingBriefSchema", () => {
  it("validates briefMarkdown length floor", () => {
    const result = MeetingBriefSchema.safeParse({
      eventId: "e1",
      eventTitle: "Discovery",
      eventStart: "2030-05-08T10:00:00.000Z",
      attendeeEmail: "p@example.com",
      dossier: {
        prospectName: "P",
        companyName: "C",
        summary: "Twelve characters of summary.",
        whyNow: [],
        talkingPoints: ["A talking point with enough length"],
        likelyObjections: [],
        recommendedOpener: "An opener that is twenty chars long ok.",
      },
      meetingGoal: "Confirm interest and identify decision maker",
      recommendedAgenda: ["Hi", "Bye"],
      riskFlags: [],
      briefMarkdown: "too short",
      emailed: false,
    });
    expect(result.success).toBe(false);
  });
});
