import { z } from "zod";

/**
 * The prototype spec: the single source of truth for a generated app.
 * Everything the model produces and everything a share link carries is
 * re-validated against these schemas before it reaches the renderer.
 * Text is rendered as text nodes only; there are no URLs or images in the
 * schema, so a crafted spec cannot inject markup or load remote content.
 */

export const ICONS = [
  "pill", "heart", "drop", "calendar", "bell", "user", "users", "chat", "chart",
  "pin", "stethoscope", "firstaid", "brain", "baby", "moon", "walk", "thermometer",
  "syringe", "hospital", "phone", "clock", "check", "warning", "info", "star",
  "home", "list", "gear", "camera", "scan", "wheelchair", "eye", "lungs", "tooth",
  "apple", "run", "water", "book", "shield", "smile", "sun", "car", "ambulance",
  "clipboard", "flask", "dna", "virus", "bandaids", "heartbeat", "scales", "bed",
  "translate", "microphone", "video", "file", "lock", "search", "plus", "kaaba",
] as const;
export type IconName = (typeof ICONS)[number];

export const THEMES = ["navy", "cobalt", "indigo", "plum", "rose", "clay", "slate", "ocean"] as const;
export type ThemeName = (typeof THEMES)[number];

export const STATUSES = ["good", "info", "warning", "danger"] as const;

/** Design languages: each changes shapes, hero treatment, type and spacing, not just colour. */
export const STYLES = ["clinical", "warm", "bold"] as const;
export type StyleName = (typeof STYLES)[number];

const t = (max: number) => z.string().trim().min(1).max(max);
const opt = (max: number) => z.string().trim().max(max).optional();
const icon = z.enum(ICONS).optional().catch(undefined);
const status = z.enum(STATUSES).optional().catch(undefined);
/**
 * An image the team uploaded, referenced ONLY by the id our server assigned
 * (img_ + 10 chars). Never a URL: the renderer builds /api/assets/<id> itself,
 * so a spec from the model or a share link can't point at outside content.
 */
export const ASSET_ID = /^img_[a-z0-9]{10}$/;
const asset = z.string().regex(ASSET_ID).optional().catch(undefined);
/** The only way an image URL is ever built: our own route plus a validated id. */
export const assetUrl = (id: string) => `/api/assets/${id}`;

/** Target screen id for navigation. Validated against real screen ids at render time. */
const to = z.string().trim().max(40).optional();

export const BlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("hero"), eyebrow: opt(60), title: t(120), body: opt(280), icon, image: asset }),
  z.object({
    type: z.literal("image"),
    asset: z.string().regex(ASSET_ID),
    alt: opt(120),
    shape: z.enum(["wide", "square", "round"]).catch("wide"),
    caption: opt(140),
  }),
  z.object({ type: z.literal("text"), body: t(600), tone: z.enum(["normal", "muted"]).optional().catch(undefined) }),
  z.object({
    type: z.literal("stats"),
    items: z.array(z.object({ label: t(40), value: t(16), unit: opt(16), status })).min(1).max(4),
  }),
  z.object({
    type: z.literal("field"),
    label: t(80),
    input: z.enum(["text", "number", "date", "time", "choice", "multi", "scale", "longtext"]).catch("text"),
    placeholder: opt(80),
    unit: opt(16),
    options: z.array(t(40)).max(8).optional(),
  }),
  z.object({
    type: z.literal("button"),
    label: t(40),
    to,
    style: z.enum(["primary", "secondary", "danger"]).optional().catch(undefined),
    icon,
  }),
  z.object({
    type: z.literal("list"),
    title: opt(60),
    items: z
      .array(z.object({ title: t(80), meta: opt(80), icon, status, to, badge: opt(20), image: asset }))
      .min(1)
      .max(8),
  }),
  z.object({ type: z.literal("alert"), status: z.enum(STATUSES).catch("info"), title: t(100), body: opt(240) }),
  z.object({
    type: z.literal("chat"),
    messages: z.array(z.object({ from: z.enum(["user", "bot"]).catch("bot"), text: t(320) })).min(1).max(8),
    placeholder: opt(60),
    replies: z.array(t(40)).max(4).optional(),
  }),
  z.object({
    type: z.literal("chart"),
    title: t(60),
    kind: z.enum(["line", "bar"]).catch("line"),
    unit: opt(16),
    points: z.array(z.object({ label: t(12), value: z.number().finite() })).min(2).max(12),
    target: z.number().finite().optional(),
  }),
  z.object({ type: z.literal("progress"), label: t(60), value: z.number().min(0).max(100), caption: opt(80) }),
  z.object({
    type: z.literal("steps"),
    title: opt(60),
    items: z.array(z.object({ title: t(80), meta: opt(60), done: z.boolean().optional() })).min(1).max(7),
  }),
  z.object({
    type: z.literal("places"),
    title: opt(60),
    items: z.array(z.object({ name: t(60), meta: opt(60), distance: opt(16) })).min(1).max(5),
  }),
  z.object({ type: z.literal("profile"), name: t(60), meta: opt(80), initials: opt(3) }),
  z.object({
    type: z.literal("toggles"),
    items: z.array(z.object({ label: t(60), on: z.boolean().optional() })).min(1).max(6),
  }),
  z.object({
    type: z.literal("choices"),
    label: opt(80),
    items: z.array(z.object({ title: t(60), meta: opt(60), icon, to })).min(2).max(6),
  }),
  z.object({
    type: z.literal("calendar"),
    title: opt(60),
    days: z
      .array(z.object({ label: t(10), date: t(6), status, note: opt(40) }))
      .min(3)
      .max(7),
    selected: z.number().int().min(0).max(6).optional().catch(undefined),
  }),
  z.object({
    type: z.literal("medcard"),
    name: t(60),
    dose: t(60),
    time: opt(30),
    note: opt(120),
    status,
    icon,
    to,
  }),
  z.object({
    type: z.literal("onboarding"),
    slides: z.array(z.object({ title: t(80), body: opt(200), icon })).min(2).max(4),
    cta: opt(30),
    to,
  }),
  z.object({
    type: z.literal("timer"),
    label: t(60),
    seconds: z.number().int().min(5).max(3600),
    pattern: opt(60),
    caption: opt(120),
  }),
]);
export type Block = z.infer<typeof BlockSchema>;
export type BlockType = Block["type"];

export const ScreenSchema = z.object({
  id: z.string().trim().min(1).max(40).regex(/^[a-z0-9-]+$/),
  title: t(60),
  /** Short label for the screen strip and bottom tabs. */
  label: opt(24),
  tab: z.enum(ICONS).optional().catch(undefined),
  blocks: z.array(BlockSchema).min(1).max(10),
});
export type Screen = z.infer<typeof ScreenSchema>;

export const MetaSchema = z.object({
  name: t(40),
  tagline: opt(120),
  lang: z.enum(["ar", "en"]).catch("ar"),
  theme: z.enum(THEMES).catch("navy"),
  style: z.enum(STYLES).catch("clinical"),
  logo: asset,
  icon: z.enum(ICONS).catch("heart"),
  audience: opt(140),
  problem: opt(280),
  solution: opt(280),
});
export type Meta = z.infer<typeof MetaSchema>;

export const AppSpecSchema = MetaSchema.extend({
  screens: z.array(ScreenSchema).min(1).max(8),
});
export type AppSpec = z.infer<typeof AppSpecSchema>;

/**
 * Small models occasionally leak a word in an unrelated script (e.g. a Russian
 * word inside Arabic copy). Remove runs of scripts the app never uses, then tidy
 * the spacing and punctuation they leave behind. Applied to every string.
 */
const FOREIGN = /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Devanagari}\p{Script=Thai}\p{Script=Hebrew}\p{Script=Armenian}\p{Script=Georgian}]+/gu;
export function cleanText<T>(value: T): T {
  if (typeof value === "string") {
    if (!FOREIGN.test(value)) return value;
    FOREIGN.lastIndex = 0;
    return value
      .replace(FOREIGN, "\u0000")
      // "X <foreign>، أي <gloss>" → "X <gloss>": the gloss was the Arabic meaning.
      .replace(/\s*\u0000\s*[،,]\s*(?:أي|يعني|i\.e\.)\s+(?:حجم\s+)?/g, " ")
      .replace(/\u0000/g, "")
      .replace(/\s+([،,.؟?!:؛])/g, "$1")
      .replace(/([،,])\s*([،,])/g, "$1")
      .replace(/(^|\s)[،,]\s*/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim() as T;
  }
  if (Array.isArray(value)) return value.map(cleanText) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanText(v)])) as T;
  }
  return value;
}

/** "Log_Check", "log check" → "log-check": models don't always follow the id format. */
export function normId(v: unknown): unknown {
  if (typeof v !== "string") return v;
  return v.trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

/** Normalise every "to" inside a block tree so links match normalised screen ids. */
function normLinks(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(normLinks);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "to" ? normId(x) : normLinks(x)]));
  }
  return v;
}

/** Drop blocks that fail validation instead of failing the whole screen. */
export function parseScreenLenient(raw: unknown): Screen | null {
  if (!raw || typeof raw !== "object") return null;
  const cleaned = cleanText(raw) as Record<string, unknown>;
  // Trim over-long screen titles and labels instead of rejecting the whole screen.
  const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : v);
  const r = {
    ...cleaned,
    id: normId(cleaned.id),
    title: clip(cleaned.title, 60),
    label: clip(cleaned.label, 24) || undefined,
    blocks: normLinks(cleaned.blocks),
  } as Record<string, unknown>;
  const blocks = Array.isArray(r.blocks)
    ? r.blocks.flatMap((b) => {
        const p = BlockSchema.safeParse(b);
        return p.success ? [p.data] : [];
      })
    : [];
  const p = ScreenSchema.safeParse({ ...r, blocks: blocks.slice(0, 10) });
  return p.success ? p.data : null;
}

export function parseSpec(raw: unknown): AppSpec | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const screens = Array.isArray(r.screens)
    ? r.screens.flatMap((s) => {
        const p = parseScreenLenient(s);
        return p ? [p] : [];
      })
    : [];
  const p = AppSpecSchema.safeParse({ ...r, screens: dedupeIds(screens).slice(0, 8) });
  return p.success ? p.data : null;
}

export function dedupeIds(screens: Screen[]): Screen[] {
  const seen = new Set<string>();
  return screens.map((s) => {
    let id = s.id;
    let n = 2;
    while (seen.has(id)) id = `${s.id}-${n++}`;
    seen.add(id);
    return id === s.id ? s : { ...s, id };
  });
}

/** Events streamed from /api/generate as NDJSON. */
/** Short, tappable follow-up suggestions the model offers after a build or change. */
export const NextSchema = z
  .array(z.string())
  .transform((a) => a.map((s) => s.trim().slice(0, 90)).filter(Boolean).slice(0, 3))
  .refine((a) => a.length > 0);

/** One direction in the concept picker: identity plus a home screen. */
export const LENSES = ["patient", "family", "clinician", "community", "self"] as const;
export const ConceptSchema = z.object({
  lens: z.enum(LENSES).catch("patient"),
  why: t(160),
  meta: MetaSchema,
  home: ScreenSchema,
});
export type Concept = z.infer<typeof ConceptSchema>;

export type StreamEvent =
  | { type: "meta"; meta: Meta }
  | { type: "screen"; screen: Screen }
  | { type: "next"; items: string[] }
  | { type: "concept"; index: number; concept: Concept }
  | { type: "done"; count: number }
  | { type: "error"; message: string; code?: string };
