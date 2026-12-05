import { z } from "zod";
import { completeJson, LlmError } from "@/server/llm";
import { guard, guardResponse, GuardError } from "@/server/guard";
import { cacheKey, getCached, setCached } from "@/server/memory";
import { REVIEW_SYSTEM, personaReviewMessage, safetyReviewMessage } from "@/server/prompt";
import { parseSpec } from "@/lib/spec";
import { PERSONAS } from "@/lib/personas";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const FINDINGS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["findings"],
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "severity", "screenId"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          severity: { type: "string", enum: ["high", "medium", "low"] },
          screenId: { type: "string" },
        },
      },
    },
  },
} as const;

const Findings = z.object({
  findings: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(160),
        detail: z.string().trim().min(1).max(500),
        severity: z.enum(["high", "medium", "low"]).catch("medium"),
        screenId: z.string().max(40).optional(),
      }),
    )
    .max(6),
});

export async function POST(req: Request) {
  try {
    const body = await guard(req, "review");
    const spec = parseSpec(body.spec);
    if (!spec) throw new GuardError(400, "bad_spec");
    const lang = body.lang === "en" ? "en" : "ar";
    const json = JSON.stringify(spec);
    // The same app and the same reviewer get the same findings: no second model call.
    const key = cacheKey("review", lang, body.kind, body.persona ?? "", spec);
    const hit = await getCached<{ findings: unknown[] }>(key);
    if (hit) return Response.json(hit);

    let user: string;
    if (body.kind === "persona") {
      const p = PERSONAS.find((x) => x.id === body.persona);
      if (!p) throw new GuardError(400, "bad_persona");
      user = personaReviewMessage(json, p.profile, lang);
    } else {
      user = safetyReviewMessage(json, lang);
    }

    const text = await completeJson({
      system: REVIEW_SYSTEM,
      user,
      effort: "low",
      maxTokens: 8000,
      schema: FINDINGS_SCHEMA as unknown as Record<string, unknown>,
    });
    let output: unknown;
    try {
      // Tolerate a stray code fence around the JSON.
      output = JSON.parse(text.replace(/^\s*```(?:json)?/, "").replace(/```\s*$/, ""));
    } catch {
      throw new GuardError(502, "upstream");
    }
    const parsed = Findings.safeParse(output);
    if (!parsed.success) throw new GuardError(502, "upstream");
    await setCached(key, { findings: parsed.data.findings }, 7);
    return Response.json({ findings: parsed.data.findings });
  } catch (e) {
    if (e instanceof LlmError) {
      const map = { not_configured: 503, rate_limited: 429, refused: 422, upstream: 502 } as const;
      const code = e.code === "refused" ? "model_refused" : e.code;
      return guardResponse(new GuardError(map[e.code], code));
    }
    return guardResponse(e);
  }
}
