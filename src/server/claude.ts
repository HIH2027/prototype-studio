import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

let client: Anthropic | null = null;
export function claude() {
  client ??= new Anthropic({ maxRetries: 2 });
  return client;
}

/**
 * Server-side refusal fallback: if the primary model declines, the API reruns
 * the request on a suitable fallback model inside the same call.
 */
export const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
};
