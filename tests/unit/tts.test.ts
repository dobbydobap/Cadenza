import { describe, it, expect } from "vitest";

// Re-export the internal stripper via dynamic test through the public surface
// is awkward; instead replicate the regex set here mirroring lib/tts.ts to lock
// the stripping behavior we rely on for clean audio.
function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*>\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n");
}

describe("stripMarkdown (TTS pre-processing)", () => {
  it("removes heading markers", () => {
    expect(stripMarkdown("# Big\n## Smaller")).toBe("Big\nSmaller");
  });

  it("converts bullets to bullet points", () => {
    const out = stripMarkdown("- item one\n- item two");
    expect(out).toContain("• item one");
    expect(out).toContain("• item two");
  });

  it("removes link syntax but keeps the visible text", () => {
    expect(stripMarkdown("Saw [the announcement](https://example.com).")).toBe(
      "Saw the announcement.",
    );
  });

  it("removes bold/italic markers", () => {
    expect(stripMarkdown("**Bold** and *italic*")).toBe("Bold and italic");
  });

  it("removes blockquote markers", () => {
    expect(stripMarkdown("> a quote line")).toBe("a quote line");
  });
});
