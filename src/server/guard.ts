import "server-only";
import { timingSafeEqual } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { isConfigured } from "./llm";

/**
 * Abuse protection for a public page that spends the owner's model credits:
 * same-origin check, optional event access code, per-IP hourly limits, a
 * global daily cap, and a body size cap. Uses Upstash Redis when configured,
 * memory otherwise (local development only: memory limits don't hold on
 * serverless, so production refuses model calls without Redis).
 */

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

type Bucket = "generate" | "review" | "share";
// Per visitor (IP) per hour. Builds and change requests share "generate".
const LIMITS: Record<Bucket, [number, `${number} m`]> = {
  generate: [Number(process.env.LIMIT_GENERATE ?? 10), "60 m"],
  review: [Number(process.env.LIMIT_REVIEW ?? 10), "60 m"],
  share: [Number(process.env.LIMIT_SHARE ?? 30), "60 m"],
};
// All visitors together, per UTC day.
const DAILY_MODEL_CALLS = Number(process.env.LIMIT_DAILY_TOTAL ?? 400);

const limiters = redis
  ? (Object.fromEntries(
      (Object.keys(LIMITS) as Bucket[]).map((b) => [
        b,
        new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(...LIMITS[b]), prefix: `ps:rl:${b}` }),
      ]),
    ) as Record<Bucket, Ratelimit>)
  : null;

const memory = new Map<string, number[]>();
function memoryLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) return false;
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) memory.clear();
  return true;
}

export class GuardError extends Error {
  constructor(public status: number, public code: string, message = code) {
    super(message);
  }
}

export function clientIp(req: Request) {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  // Browsers always send Origin on cross-origin POSTs; a missing header means a
  // same-origin request or a non-browser client, which the access code covers.
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

function codeOk(req: Request) {
  const expected = process.env.ACCESS_CODE?.trim();
  if (!expected) return true;
  const given = (req.headers.get("x-access-code") ?? "").trim();
  const a = Buffer.from(given.toLowerCase());
  const b = Buffer.from(expected.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Throws GuardError when the request must be refused. Returns the parsed JSON body. */
export async function guard(req: Request, bucket: Bucket, { maxBytes = 60_000, model = true, json = true } = {}) {
  if (!sameOrigin(req)) throw new GuardError(403, "bad_origin");
  if (model && !isConfigured()) throw new GuardError(503, "not_configured");
  // In production, refuse to spend model credits unless shared limits exist:
  // memory limits are per serverless instance and barely limit anything there.
  if (model && process.env.VERCEL_ENV === "production" && !redis) {
    throw new GuardError(503, "not_configured", "production needs Upstash Redis for limits");
  }
  if (model && !codeOk(req)) {
    throw new GuardError(401, req.headers.get("x-access-code") ? "access_denied" : "access_required");
  }

  const ip = clientIp(req);
  const [max, win] = LIMITS[bucket];
  if (limiters) {
    const r = await limiters[bucket].limit(ip);
    if (!r.success) throw new GuardError(429, "rate_limited");
    if (model) {
      const day = new Date().toISOString().slice(0, 10);
      const n = await redis!.incr(`ps:daily:${day}`);
      if (n === 1) await redis!.expire(`ps:daily:${day}`, 60 * 60 * 26);
      if (n > DAILY_MODEL_CALLS) throw new GuardError(429, "rate_limited");
    }
  } else if (!memoryLimit(`${bucket}:${ip}`, max, parseInt(win) * 60_000)) {
    throw new GuardError(429, "rate_limited");
  }

  if (!json) {
    // Multipart uploads: the caller reads the body; check the declared size here.
    if (Number(req.headers.get("content-length") ?? 0) > maxBytes) throw new GuardError(413, "too_large");
    return {};
  }
  const raw = await req.text();
  if (raw.length > maxBytes) throw new GuardError(413, "too_large");
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new GuardError(400, "bad_json");
  }
}

export function guardResponse(e: unknown) {
  if (e instanceof GuardError) {
    return Response.json({ code: e.code, message: e.message }, { status: e.status });
  }
  console.error(e);
  return Response.json({ code: "server_error", message: "server error" }, { status: 500 });
}
