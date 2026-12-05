import { z } from "zod";
import { completeJson, LlmError } from "@/server/llm";
import { guard, guardResponse, GuardError } from "@/server/guard";
import { cacheKey, getCached, setCached } from "@/server/memory";
import { PITCH_SYSTEM, pitchMessage } from "@/server/prompt";
import { parseLooseJson } from "@/server/json";
import { cleanText, parseSpec } from "@/lib/spec";

export const maxDuration = 120;

const CRITERIA = ["impact", "innovation", "feasibility", "safety", "ux"] as const;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["scores", "fixes", "script", "questions"],
  properties: {
    scores: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterion", "score", "why"],
        properties: {
          criterion: { type: "string", enum: [...CRITERIA] },
          score: { type: "integer" },
          why: { type: "string" },
        },
      },
    },
    fixes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "request"],
        properties: { title: { type: "string" }, request: { type: "string" } },
      },
    },
    script: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["screenId", "line"],
        properties: { screenId: { type: "string" }, line: { type: "string" } },
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["q", "a"],
        properties: { q: { type: "string" }, a: { type: "string" } },
      },
    },
  },
};

const s = (n: number) => z.string().trim().min(1).transform((v) => v.slice(0, n));
const Pitch = z.object({
  scores: z
    .array(z.object({ criterion: z.enum(CRITERIA), score: z.coerce.number().int().min(1).max(5).catch(3), why: s(220) }))
    .min(3)
    .max(5),
  fixes: z.array(z.object({ title: s(80), request: s(300) })).min(1).max(3),
  script: z.array(z.object({ screenId: z.string().max(40), line: s(400) })).min(3).max(8),
  questions: z.array(z.object({ q: s(200), a: s(400) })).min(1).max(3),
});
export type PitchPack = z.infer<typeof Pitch>;

export async function POST(req: Request) {
  try {
    const body = await guard(req, "review");
    const spec = parseSpec(body.spec);
    if (!spec) throw new GuardError(400, "bad_spec");
    const lang = body.lang === "en" ? "en" : "ar";
    const idea = typeof body.idea === "string" ? body.idea.slice(0, 1500) : "";
    // The same app gets the same pitch pack: no second model call.
    const key = cacheKey("pitch", lang, spec);
    const hit = await getCached<PitchPack>(key);
    if (hit) return Response.json(hit);

    const text = await completeJson({
      system: PITCH_SYSTEM,
      user: pitchMessage(JSON.stringify(spec), idea, lang),
      effort: "low",
      maxTokens: 8000,
      schema: SCHEMA,
    });
    const raw = parseLooseJson(text.replace(/^\s*```(?:json)?/, "").replace(/```\s*$/, "").trim());
    const parsed = Pitch.safeParse(cleanText(raw));
    if (!parsed.success) throw new GuardError(502, "upstream");

    // Script lines may only point at real screens; others fall back to home.
    const ids = new Set(spec.screens.map((x) => x.id));
    const pack = {
      ...parsed.data,
      script: parsed.data.script.map((l) => ({ ...l, screenId: ids.has(l.screenId) ? l.screenId : spec.screens[0].id })),
    };
    await setCached(key, pack, 7);
    return Response.json(pack);
  } catch (e) {
    if (e instanceof LlmError) {
      const map = { not_configured: 503, rate_limited: 429, refused: 422, upstream: 502 } as const;
      return guardResponse(new GuardError(map[e.code], e.code === "refused" ? "model_refused" : e.code));
    }
    return guardResponse(e);
  }
}
