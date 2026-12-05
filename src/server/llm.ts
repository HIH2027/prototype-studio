import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/**
 * One small interface over two providers:
 * - OpenRouter (default when OPENROUTER_API_KEY is set), OpenAI-compatible API.
 * - Anthropic directly (when only ANTHROPIC_API_KEY is set).
 * Model: LLM_MODEL, defaulting to Claude Haiku 5.5 on either provider.
 */

type Effort = "low" | "medium" | "high";
type Args = { system: string; user: string; effort: Effort; maxTokens: number; signal?: AbortSignal };

export class LlmError extends Error {
  constructor(public code: "not_configured" | "rate_limited" | "refused" | "upstream", message: string = code) {
    super(message);
  }
}

const OPENROUTER = "https://openrouter.ai/api/v1/chat/completions";
const provider = () => (process.env.OPENROUTER_API_KEY ? "openrouter" : process.env.ANTHROPIC_API_KEY ? "anthropic" : null);

export const isConfigured = () => provider() !== null;

/**
 * The system prompt is long and identical across calls, so it is marked for
 * prompt caching: repeat calls read it from cache at a fraction of the price.
 * OpenRouter passes cache_control through to Anthropic models.
 */
function systemMessage(system: string) {
  return { role: "system", content: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }] };
}

function model() {
  const m = process.env.LLM_MODEL?.trim();
  if (provider() === "openrouter") return m || "anthropic/claude-haiku-5.5";
  return m?.replace(/^anthropic\//, "").replace(/\./g, "-") || "claude-haiku-5-5";
}

function statusError(status: number, detail: string): LlmError {
  if (status === 401 || status === 403) return new LlmError("not_configured", detail);
  if (status === 402 || status === 429) return new LlmError("rate_limited", detail); // 402 = OpenRouter credits exhausted
  return new LlmError("upstream", `${status} ${detail}`);
}

function openRouterHeaders() {
  return {
    authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "content-type": "application/json",
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://github.com/HIH2027/prototype-studio",
    "X-Title": "Prototype Studio",
  };
}

/** Streams the model's text output as it is generated. */
export async function* streamText({ system, user, effort, maxTokens, signal }: Args): AsyncGenerator<string> {
  const p = provider();
  if (!p) throw new LlmError("not_configured");

  if (p === "anthropic") {
    const client = new Anthropic({ maxRetries: 2 });
    const ms = client.messages.stream(
      {
        model: model(),
        max_tokens: maxTokens,
        output_config: { effort },
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: user }],
      },
      { signal },
    );
    try {
      for await (const ev of ms) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") yield ev.delta.text;
      }
      const final = await ms.finalMessage();
      if (final.stop_reason === "refusal") throw new LlmError("refused", final.stop_details?.explanation ?? "refused");
    } catch (e) {
      if (e instanceof LlmError) throw e;
      const status = (e as { status?: number }).status;
      throw status ? statusError(status, String(e)) : e;
    }
    return;
  }

  const res = await fetch(OPENROUTER, {
    method: "POST",
    headers: openRouterHeaders(),
    signal,
    body: JSON.stringify({
      model: model(),
      stream: true,
      max_tokens: maxTokens,
      reasoning: { effort },
      messages: [
        systemMessage(system),
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok || !res.body) throw statusError(res.status, await res.text().catch(() => ""));

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue; // SSE comments such as ": OPENROUTER PROCESSING"
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      let chunk: {
        error?: { code?: number; message?: string };
        choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
      };
      try {
        chunk = JSON.parse(data);
      } catch {
        continue;
      }
      if (chunk.error) throw statusError(chunk.error.code ?? 500, chunk.error.message ?? "stream error");
      const c = chunk.choices?.[0];
      if (c?.delta?.content) yield c.delta.content;
      if (c?.finish_reason === "content_filter" || c?.finish_reason === "refusal") throw new LlmError("refused");
    }
  }
}

/** One-shot call constrained to a JSON schema; returns the raw JSON text. */
export async function completeJson({
  system,
  user,
  effort,
  maxTokens,
  schema,
}: Omit<Args, "signal"> & { schema: Record<string, unknown> }): Promise<string> {
  const p = provider();
  if (!p) throw new LlmError("not_configured");

  if (p === "anthropic") {
    try {
      const res = await new Anthropic({ maxRetries: 2 }).messages.create({
        model: model(),
        max_tokens: maxTokens,
        output_config: { effort, format: { type: "json_schema", schema } },
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: user }],
      });
      if (res.stop_reason === "refusal") throw new LlmError("refused", res.stop_details?.explanation ?? "refused");
      return res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    } catch (e) {
      if (e instanceof LlmError) throw e;
      const status = (e as { status?: number }).status;
      throw status ? statusError(status, String(e)) : e;
    }
  }

  const res = await fetch(OPENROUTER, {
    method: "POST",
    headers: openRouterHeaders(),
    body: JSON.stringify({
      model: model(),
      max_tokens: maxTokens,
      reasoning: { effort },
      response_format: { type: "json_schema", json_schema: { name: "findings", strict: true, schema } },
      messages: [
        systemMessage(system),
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw statusError(res.status, await res.text().catch(() => ""));
  const j = (await res.json()) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
  const c = j.choices?.[0];
  if (c?.finish_reason === "content_filter" || c?.finish_reason === "refusal") throw new LlmError("refused");
  return c?.message?.content ?? "";
}

/**
 * One cheap vision call per uploaded image: what is it, and where would it fit
 * (logo vs photo). The build prompt then places images sensibly.
 */
export async function describeImage(dataUrl: string, lang: "ar" | "en"): Promise<{ role: "logo" | "photo" | "other"; description: string }> {
  const p = provider();
  if (!p) throw new LlmError("not_configured");
  const ask = `Describe this image for an app designer in one short ${lang === "ar" ? "Arabic" : "English"} phrase (max 12 words), and classify it as "logo" (a logo, emblem or wordmark), "photo" (a photo or illustration suited to a hero, card or gallery) or "other". Reply as JSON: {"role":"logo|photo|other","description":"..."}. If it shows identifiable people's faces or medical records, say so in the description.`;
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["role", "description"],
    properties: { role: { type: "string", enum: ["logo", "photo", "other"] }, description: { type: "string" } },
  };
  let text = "";
  if (p === "anthropic") {
    const [, media, data] = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/) ?? [];
    const res = await new Anthropic({ maxRetries: 2 }).messages.create({
      model: model(),
      max_tokens: 1000,
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: media as "image/jpeg", data } },
            { type: "text", text: ask },
          ],
        },
      ],
    });
    text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  } else {
    const res = await fetch(OPENROUTER, {
      method: "POST",
      headers: openRouterHeaders(),
      body: JSON.stringify({
        model: model(),
        max_tokens: 1000,
        reasoning: { effort: "low" },
        response_format: { type: "json_schema", json_schema: { name: "image", strict: true, schema } },
        messages: [
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: dataUrl } },
              { type: "text", text: ask },
            ],
          },
        ],
      }),
    });
    if (!res.ok) throw statusError(res.status, await res.text().catch(() => ""));
    const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    text = j.choices?.[0]?.message?.content ?? "";
  }
  try {
    const o = JSON.parse(text.replace(/^\s*```(?:json)?/, "").replace(/```\s*$/, ""));
    const role = o.role === "logo" || o.role === "photo" ? o.role : "other";
    return { role, description: String(o.description ?? "").slice(0, 140) };
  } catch {
    return { role: "other", description: "" };
  }
}
