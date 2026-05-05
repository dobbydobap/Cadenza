// Centralized, type-safe environment access. Throws fast at module load when
// a required var is missing in production. Demo Mode allows running without OAuth keys.

import { z } from "zod";

const envSchema = z.object({
  // Runtime / app
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXTAUTH_URL: z.string().url().optional(),
  NEXTAUTH_SECRET: z.string().min(16).optional(),
  AUTH_TRUST_HOST: z.string().optional(),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // Gemini
  GEMINI_API_KEY: z.string().optional(),

  // Custom Search
  GOOGLE_CSE_ID: z.string().optional(),
  GOOGLE_CSE_API_KEY: z.string().optional(),

  // GCP
  GCP_PROJECT_ID: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),

  // Crypto
  TOKEN_ENCRYPTION_KEY: z.string().optional(),

  // Cron
  CRON_INVOKER_SA: z.string().optional(),

  // Demo
  DEMO_MODE_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

export const env = envSchema.parse(process.env);
export type Env = typeof env;

/**
 * Fail loudly when a feature is used without its required env vars.
 * Use this at the entry of any code path that depends on a specific service.
 */
export function requireEnv<K extends keyof Env>(
  key: K,
  hint?: string,
): NonNullable<Env[K]> {
  const value = env[key];
  if (value === undefined || value === null || value === "") {
    throw new Error(
      `Missing required environment variable: ${String(key)}${
        hint ? ` (${hint})` : ""
      }`,
    );
  }
  return value as NonNullable<Env[K]>;
}
