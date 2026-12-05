import { z } from "zod";
import { claude, FALLBACK, MODEL } from "@/server/claude";
import { guard, guardResponse, GuardError } from "@/server/guard";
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

    let user: string;
    if (body.kind === "persona") {
      const p = PERSONAS.find((x) => x.id === body.persona);
      if (!p) throw new GuardError(400, "bad_persona");
      user = personaReviewMessage(json, p.profile, lang);
    } else {
      user = safetyReviewMessage(json, lang);
    }

    const res = await claude().beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      ...FALLBACK,
      output_config: { effort: "low", format: { type: "json_schema", schema: FINDINGS_SCHEMA } },
      system: REVIEW_SYSTEM,
      messages: [{ role: "user", content: user }],
    });

    if (res.stop_reason === "refusal") {
      return Response.json({ code: "model_refused", message: res.stop_details?.explanation ?? "refused" }, { status: 422 });
    }
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const parsed = Findings.safeParse(JSON.parse(text));
    if (!parsed.success) throw new GuardError(502, "upstream");
    return Response.json({ findings: parsed.data.findings });
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (!(e instanceof GuardError) && status === 429) return guardResponse(new GuardError(429, "rate_limited"));
    return guardResponse(e);
  }
}
