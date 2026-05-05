import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isDemoMode(searchParams: URLSearchParams | { demo?: string }): boolean {
  if (process.env.DEMO_MODE_ENABLED !== "true") return false;
  if (searchParams instanceof URLSearchParams) {
    return searchParams.get("demo") === "1";
  }
  return searchParams.demo === "1";
}

export function assertEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
