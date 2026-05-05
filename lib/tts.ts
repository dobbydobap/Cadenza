import { TextToSpeechClient } from "@google-cloud/text-to-speech";

let _client: TextToSpeechClient | null = null;

function client(): TextToSpeechClient {
  if (_client) return _client;
  _client = new TextToSpeechClient();
  return _client;
}

/**
 * Convert a brief's plain-text version to MP3 audio bytes.
 * Strips Markdown so the synthesizer doesn't read out hashes and asterisks.
 */
export async function synthesizeBriefAudio(input: {
  text: string;
  voice?: string;
}): Promise<Buffer> {
  const cleaned = stripMarkdown(input.text).slice(0, 4500); // ~5 KB cap on synthesis

  const [response] = await client().synthesizeSpeech({
    input: { text: cleaned },
    voice: {
      languageCode: "en-US",
      name: input.voice ?? "en-US-Neural2-J",
    },
    audioConfig: {
      audioEncoding: "MP3",
      speakingRate: 1.05,
      pitch: 0,
    },
  });

  if (!response.audioContent) {
    throw new Error("No audio returned from Text-to-Speech");
  }
  return Buffer.from(response.audioContent as Uint8Array);
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, "") // fenced code
    .replace(/`([^`]+)`/g, "$1") // inline code
    .replace(/^#{1,6}\s+/gm, "") // headings
    .replace(/\*\*([^*]+)\*\*/g, "$1") // bold
    .replace(/\*([^*]+)\*/g, "$1") // italic
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "") // images
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // links
    .replace(/^\s*[-*+]\s+/gm, "• ") // bullets
    .replace(/^\s*>\s+/gm, "") // blockquotes
    .replace(/\n{3,}/g, "\n\n");
}
