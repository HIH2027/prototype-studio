import { LlmError, streamText } from "@/server/llm";
import { guard, guardResponse, GuardError } from "@/server/guard";
import { createSystemPrompt, createUserMessage, editUserMessage } from "@/server/prompt";
import { cleanText, MetaSchema, parseScreenLenient, parseSpec, type StreamEvent } from "@/lib/spec";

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
  let user: string;
  let effort: "low" | "medium";
  if (body.mode === "edit") {
    const spec = parseSpec(body.spec);
    const instruction = typeof body.instruction === "string" ? body.instruction.trim().slice(0, 1200) : "";
    if (!spec || instruction.length < 3) return guardResponse(new GuardError(400, "too_short"));
    const focus = typeof body.focus === "string" ? body.focus.slice(0, 40) : undefined;
    user = editUserMessage(JSON.stringify(spec), instruction, spec.lang ?? lang, focus);
    effort = "low";
  } else {
    const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1500) : "";
    if (prompt.length < 12) return guardResponse(new GuardError(400, "too_short"));
    user = createUserMessage(prompt, lang);
    effort = process.env.BUILD_EFFORT === "medium" ? "medium" : "low";
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: StreamEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      const seen = new Set<string>();
      let buf = "";
      let screens = 0;
      let metaSent = false;

      const handleLine = (rawLine: string) => {
        const line = rawLine.trim().replace(/^```(?:json|jsonl)?/, "").replace(/```$/, "").trim();
        if (!line.startsWith("{")) return;
        let obj: Record<string, unknown>;
        try {
          obj = JSON.parse(line);
        } catch {
          return;
        }
        if (obj.meta && !metaSent) {
          const m = MetaSchema.safeParse(cleanText({ lang, ...(obj.meta as object) }));
          if (m.success) {
            metaSent = true;
            send({ type: "meta", meta: m.data });
          }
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
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            handleLine(buf.slice(0, nl));
            buf = buf.slice(nl + 1);
          }
        }
        handleLine(buf);
        if (!metaSent || !screens) send({ type: "error", code: "empty", message: "no usable output" });
        else send({ type: "done", count: screens });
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
