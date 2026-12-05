import "server-only";
import { createHash } from "node:crypto";
import { redis } from "./guard";

/**
 * Memory so the model doesn't redo (and re-bill) the same work:
 *  1. Exact cache: the same request (same idea, same app, same review) is served
 *     from Redis instantly at zero model cost. Workshops reuse starter ideas a lot.
 *  2. Library retrieval: every generated direction is remembered with its idea.
 *     For a new idea we retrieve the most similar past ones and tell the model
 *     which names and angles are taken, so results stay fresh instead of repeating.
 * Without Redis (local dev) everything degrades to "no memory".
 */

const DAY = 60 * 60 * 24;

/** Arabic-aware normalisation: no diacritics, unified alef/yaa/taa marbuta, no punctuation. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cacheKey(kind: string, ...parts: unknown[]) {
  const h = createHash("sha256").update(JSON.stringify(parts)).digest("base64url").slice(0, 32);
  return `ps:c:${kind}:${h}`;
}

export async function getCached<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const v = await redis.get<T | string>(key);
    if (v == null) return null;
    return (typeof v === "string" ? JSON.parse(v) : v) as T;
  } catch {
    return null;
  }
}

export async function setCached(key: string, value: unknown, days = 30) {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), { ex: days * DAY });
  } catch {}
}

// ───────────── Library: retrieval of similar past directions ─────────────

type LibItem = { idea: string; name: string; angle: string; lens: string };
const LIB = "ps:lib";
const LIB_MAX = 400;

// Words that carry no meaning for matching ideas.
const STOP = new Set(
  "تطبيق تطبيقا يساعد يتابع يعرض للمريض المرضى مرضى الذي التي الى على في من عن مع او و ثم كل عند اذا لو هذا هذه app an the a of for to and with that helps which who in on by is are"
    .split(" "),
);

function terms(text: string) {
  return new Set(
    normalize(text)
      .split(" ")
      .map((w) => w.replace(/^(وال|بال|كال|فال|لل|ال)/, ""))
      .filter((w) => w.length > 2 && !STOP.has(w)),
  );
}

function similarity(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

export async function remember(idea: string, items: { name: string; angle: string; lens: string }[]) {
  if (!redis || !items.length) return;
  try {
    const rows = items.map((i) => JSON.stringify({ idea: idea.slice(0, 300), ...i } satisfies LibItem));
    await redis.lpush(LIB, ...rows);
    await redis.ltrim(LIB, 0, LIB_MAX - 1);
  } catch {}
}

/** The most similar past directions for this idea (names and angles to avoid repeating). */
export async function recall(idea: string, k = 6): Promise<LibItem[]> {
  if (!redis) return [];
  try {
    const rows = await redis.lrange<LibItem | string>(LIB, 0, LIB_MAX - 1);
    const q = terms(idea);
    return rows
      .map((r) => (typeof r === "string" ? (JSON.parse(r) as LibItem) : r))
      .map((it) => ({ it, s: similarity(q, terms(`${it.idea} ${it.angle}`)) }))
      .filter((x) => x.s >= 0.12)
      .sort((a, b) => b.s - a.s)
      .slice(0, k)
      .map((x) => x.it);
  } catch {
    return [];
  }
}
