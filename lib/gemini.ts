import { GoogleGenAI, type GenerateContentResponse } from "@google/genai";
import { z } from "zod";
import { requireEnv } from "@/lib/env";

let _client: GoogleGenAI | null = null;

function client(): GoogleGenAI {
  if (_client) return _client;
  _client = new GoogleGenAI({ apiKey: requireEnv("GEMINI_API_KEY") });
  return _client;
}

export type GeminiModel =
  | "gemini-2.5-pro"
  | "gemini-2.5-flash"
  | "gemini-2.0-flash"
  | "gemini-1.5-pro"
  | "gemini-1.5-flash";

export interface GenerateOptions<T> {
  model?: GeminiModel;
  systemInstruction?: string;
  prompt: string;
  /** A JSON-Schema-compatible object (Gemini's responseSchema format). */
  responseSchema: Record<string, unknown>;
  /** Zod schema used to validate (and narrow the type of) the parsed response. */
  validator: z.ZodType<T>;
  temperature?: number;
  maxOutputTokens?: number;
}

/**
 * Single helper for every Gemini call in the app.
 *
 * - Uses structured output (`responseMimeType: "application/json"` + schema)
 * - Validates with Zod before returning
 * - Throws with the raw response on validation failure for fast debugging
 */
export async function generate<T>({
  model = "gemini-2.5-flash",
  systemInstruction,
  prompt,
  responseSchema,
  validator,
  temperature = 0.4,
  maxOutputTokens = 2048,
}: GenerateOptions<T>): Promise<T> {
  const response: GenerateContentResponse = await client().models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
      temperature,
      maxOutputTokens,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned no text");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(
      `Gemini returned invalid JSON. Raw output:\n${text}\n\nError: ${
        err instanceof Error ? err.message : String(err)
      }`,
    );
  }

  const result = validator.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `Gemini output failed schema validation. Issues: ${JSON.stringify(
        result.error.issues,
      )}\n\nRaw output:\n${text}`,
    );
  }
  return result.data;
}

/**
 * Convenience: classification with Flash (cheap, fast).
 */
export async function classify<T>(
  args: Omit<GenerateOptions<T>, "model" | "temperature">,
): Promise<T> {
  return generate({ ...args, model: "gemini-2.5-flash", temperature: 0.1 });
}

/**
 * Convenience: synthesis / drafting with Pro (high quality).
 */
export async function synthesize<T>(
  args: Omit<GenerateOptions<T>, "model" | "temperature">,
): Promise<T> {
  return generate({ ...args, model: "gemini-2.5-pro", temperature: 0.5 });
}
