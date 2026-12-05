import { LlmError, streamText } from "@/server/llm";
import { parseLooseJson, takeObjects } from "@/server/json";
import { cacheKey, getCached, normalize, setCached } from "@/server/memory";
import { readAttachments } from "@/server/attachments";
import { guard, guardResponse, GuardError } from "@/server/guard";
import { buildFromConceptMessage, createSystemPrompt, createUserMessage, editUserMessage } from "@/server/prompt";
import { cleanText, ConceptSchema, MetaSchema, NextSchema, parseScreenLenient, parseSpec, type Meta, type StreamEvent } from "@/lib/spec";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

const SYSTEM = createSystemPrompt();

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await guard(req, "generate");
  } catch (e) {
    return guardResponse(e);
  }

  const lang = body.lang === "en" ? "en" : "ar";
  const att = readAttachments(body);
  let user: string;
  let effort: "low" | "medium";
  // When building from a chosen concept, its identity is locked so the full app
  // looks exactly like the card the team picked.
  let lock: Partial<Meta> = {};
  let key: string;
  if (body.mode === "edit") {
    const spec = parseSpec(body.spec);
    const instruction = typeof body.instruction === "string" ? body.instruction.trim().slice(0, 1200) : "";
    if (!spec || instruction.length < 3) return guardResponse(new GuardError(400, "too_short"));
    const focus = typeof body.focus === "string" ? body.focus.slice(0, 40) : undefined;
    user = editUserMessage(JSON.stringify(spec), instruction, spec.lang ?? lang, focus);
    effort = "low";
    user += att.text;
    key = cacheKey("edit", spec, normalize(instruction), focus, att.assets, att.data);
  } else {
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1500) : "";
    if (prompt.length < 12) return guardResponse(new GuardError(400, "too_short"));
    const concept = body.concept ? ConceptSchema.safeParse(cleanText(body.concept)) : null;
    if (concept?.success) {
      const { name, tagline, theme, style, icon, logo } = concept.data.meta;
      lock = { name, tagline, theme, style, icon, ...(logo ? { logo } : {}) };
      user = buildFromConceptMessage(prompt, JSON.stringify({ meta: concept.data.meta, home: concept.data.home }), lang);
    } else {
      user = createUserMessage(prompt, lang);
    }
    effort = process.env.BUILD_EFFORT === "medium" ? "medium" : "low";
    user += att.text;
    key = cacheKey("build", lang, normalize(prompt), concept?.success ? concept.data : null, att.assets, att.data);
  }

  // Memory: an identical build or change was already generated, so replay it.
  const replay = await getCached<StreamEvent[]>(key);
  if (replay?.length) {
    const lines = [...replay, { type: "done", count: replay.filter((e) => e.type === "screen").length }];
    return new Response(lines.map((e) => JSON.stringify(e)).join("\n") + "\n", {
      headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
    });
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const record: StreamEvent[] = [];
      const send = (e: StreamEvent) => {
        if (e.type === "meta" || e.type === "screen" || e.type === "next") record.push(e);
        controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      };
      const seen = new Set<string>();
      let buf = "";
      let screens = 0;
      let metaSent = false;

      const handleLine = (rawLine: string) => {
        const line = rawLine.trim().replace(/^```(?:json|jsonl)?/, "").replace(/```$/, "").trim();
        if (!line.startsWith("{")) return;
        const obj = parseLooseJson(line) as Record<string, unknown> | null;
        if (!obj) return;
        if (obj.meta && !metaSent) {
          const m = MetaSchema.safeParse(cleanText({ lang, ...(obj.meta as object), ...lock }));
          if (m.success) {
            metaSent = true;
            send({ type: "meta", meta: m.data });
          }
        } else if (obj.next) {
          const n = NextSchema.safeParse(cleanText(obj.next));
          if (n.success) send({ type: "next", items: n.data });
        } else if (obj.screen && screens < 8) {
          const s = parseScreenLenient(obj.screen);
          if (s && !seen.has(s.id) && s.blocks.length) {
            seen.add(s.id);
            screens++;
            send({ type: "screen", screen: s });
          }
        }
      };

      try {
        for await (const text of streamText({ system: SYSTEM, user, effort, maxTokens: 32000, signal: req.signal })) {
          buf += text;
          const { objects, rest } = takeObjects(buf);
          objects.forEach(handleLine);
          buf = rest;
        }
        if (buf.trim()) handleLine(buf);
        if (!metaSent || !screens) send({ type: "error", code: "empty", message: "no usable output" });
        else {
          send({ type: "done", count: screens });
          await setCached(key, record);
        }
      } catch (e) {
        if (!req.signal.aborted) {
          console.error("generate failed", e);
          const code = e instanceof LlmError ? e.code : "upstream";
          // A refusal after some screens arrived still leaves a usable prototype.
          if (!(code === "refused" && screens)) {
            send({ type: "error", code: code === "refused" ? "model_refused" : code, message: "generation failed" });
          } else {
            send({ type: "done", count: screens });
          }
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
