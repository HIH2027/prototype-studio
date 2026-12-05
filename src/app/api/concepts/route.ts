import { LlmError, streamText } from "@/server/llm";
import { parseLooseJson, takeObjects } from "@/server/json";
import { guard, guardResponse, GuardError } from "@/server/guard";
import { conceptSystemPrompt, conceptUserMessage } from "@/server/prompt";
import { cacheKey, getCached, normalize, recall, remember, setCached } from "@/server/memory";
import { readAttachments } from "@/server/attachments";
import { cleanText, LENSES, MetaSchema, parseScreenLenient, STYLES, THEMES, type Concept, type StreamEvent } from "@/lib/spec";

export const maxDuration = 120;

const SYSTEM = conceptSystemPrompt();

/** Pick three different themes so the concepts look different at a glance. */
function pickThemes(): (typeof THEMES)[number][] {
  const pool = [...THEMES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await guard(req, "generate");
  } catch (e) {
    return guardResponse(e);
  }
  const lang = body.lang === "en" ? "en" : "ar";
  const idea = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1500) : "";
  if (idea.length < 12) return guardResponse(new GuardError(400, "too_short"));

  // Server-assigned slots keep the three directions apart: different audience
  // lens, different design language, different colour.
  // Memory: the same idea is served from cache (no model call) unless the team
  // asks for fresh directions; then we also avoid what they already saw.
  const att = readAttachments(body);
  const key = cacheKey("concepts", lang, normalize(idea), att.assets, att.data);
  const fresh = body.fresh === true;
  const cached = await getCached<Concept[]>(key);
  if (cached?.length && !fresh) {
    const body = cached.map((concept, index) => JSON.stringify({ type: "concept", index, concept })).join("\n");
    return new Response(`${body}\n${JSON.stringify({ type: "done", count: cached.length, cached: true })}\n`, {
      headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const similar = await recall(idea);
  const avoid = [
    ...(cached ?? []).map((c) => ({ name: c.meta.name, angle: c.why })),
    ...similar.map((s) => ({ name: s.name, angle: s.angle })),
  ].slice(0, 9);

  const lenses: (typeof LENSES)[number][] = ["patient", "family", "clinician"];
  const themes = pickThemes();
  const styles = [...STYLES].sort(() => Math.random() - 0.5);
  const slots = lenses.map((lens, i) => ({ lens, style: styles[i], theme: themes[i] }));

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: StreamEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      let buf = "";
      let count = 0;
      const names = new Set<string>();
      const made: Concept[] = [];

      const handleLine = (raw: string) => {
        const line = raw.trim().replace(/^```(?:json|jsonl)?/, "").replace(/```$/, "").trim();
        if (!line.startsWith("{") || count >= 3) return;
        const obj = parseLooseJson(line) as Record<string, unknown> | null;
        if (!obj) {
          console.warn("concept line unparseable", line.length, line.slice(-120));
          return;
        }
        // Models sometimes put the home screen beside the concept or under another key.
        const base = (obj.concept ?? (obj.meta ? obj : null)) as Record<string, unknown> | null;
        const c = base
          ? (cleanText({ ...base, home: base.home ?? base.screen ?? base.homeScreen ?? obj.home ?? obj.screen }) as Record<string, unknown>)
          : null;
        if (!c) return;
        const slot = slots[count];
        // The slot's style and theme win, so the three never collapse into one look.
        const meta = MetaSchema.safeParse({ lang, ...(c.meta as object), style: slot.style, theme: slot.theme });
        const rawHome = (c.home ?? {}) as Record<string, unknown>;
        const home = parseScreenLenient({
          ...rawHome,
          id: "home",
          title: rawHome.title || (c.meta as Record<string, unknown> | undefined)?.name,
        });
        if (!meta.success || !home || names.has(meta.data.name)) {
          console.warn(
            "concept rejected",
            !meta.success ? `meta ${meta.error.issues[0]?.path.join(".")}` : !home ? `home ${JSON.stringify(rawHome).slice(0, 240)}` : "duplicate name",
          );
          return;
        }
        names.add(meta.data.name);
        const concept: Concept = {
          lens: (LENSES as readonly string[]).includes(String(c.lens)) ? (c.lens as Concept["lens"]) : slot.lens,
          why: typeof c.why === "string" && c.why.trim() ? c.why.trim().slice(0, 160) : meta.data.tagline ?? meta.data.name,
          meta: meta.data,
          home,
        };
        send({ type: "concept", index: count, concept });
        made.push(concept);
        count++;
      };

      try {
        for await (const text of streamText({
          system: SYSTEM,
          user: conceptUserMessage(idea, lang, slots, avoid) + att.text,
          effort: "low",
          maxTokens: 12000,
          signal: req.signal,
        })) {
          buf += text;
          const { objects, rest } = takeObjects(buf);
          objects.forEach(handleLine);
          buf = rest;
        }
        if (buf.trim()) handleLine(buf);
        if (!count) send({ type: "error", code: "empty", message: "no usable concepts" });
        else {
          send({ type: "done", count });
          if (made.length === 3) await setCached(key, made);
          await remember(idea, made.map((c) => ({ name: c.meta.name, angle: c.why, lens: c.lens })));
        }
      } catch (e) {
        if (!req.signal.aborted) {
          console.error("concepts failed", e);
          const code = e instanceof LlmError ? (e.code === "refused" ? "model_refused" : e.code) : "upstream";
          if (count) send({ type: "done", count });
          else send({ type: "error", code, message: "concepts failed" });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" },
  });
}
