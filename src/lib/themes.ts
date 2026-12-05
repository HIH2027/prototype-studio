import type { ThemeName } from "./spec";

/**
 * Curated prototype themes. The model picks a name, never a hex value.
 * Every pair below is checked by scripts/check-contrast.mjs:
 * accent vs on-accent >= 4.5, ink vs bg >= 7, ink-soft vs bg >= 4.5,
 * accent vs bg >= 3 (used for large text and icons).
 */
export type Theme = {
  label: { ar: string; en: string };
  accent: string;
  onAccent: string;
  accentSoft: string;
  accentInk: string; // accent-coloured text on accentSoft
  bg: string;
  surface: string;
  line: string;
  ink: string;
  inkSoft: string;
};

export const THEME_TOKENS: Record<ThemeName, Theme> = {
  navy: {
    label: { ar: "كحلي", en: "Navy" },
    accent: "#1B3A6B", onAccent: "#FFFFFF", accentSoft: "#E6ECF6", accentInk: "#1B3A6B",
    bg: "#F6F7FA", surface: "#FFFFFF", line: "#E1E5EE", ink: "#0E1726", inkSoft: "#535E72",
  },
  cobalt: {
    label: { ar: "أزرق", en: "Cobalt" },
    accent: "#1D4ED8", onAccent: "#FFFFFF", accentSoft: "#E6EDFD", accentInk: "#1A43BC",
    bg: "#F5F7FC", surface: "#FFFFFF", line: "#DFE5F2", ink: "#0D1630", inkSoft: "#4F5B76",
  },
  indigo: {
    label: { ar: "نيلي", en: "Indigo" },
    accent: "#3A2CC4", onAccent: "#FFFFFF", accentSoft: "#ECEAFC", accentInk: "#3326B0",
    bg: "#F7F6FC", surface: "#FFFFFF", line: "#E4E1F3", ink: "#14112B", inkSoft: "#575372",
  },
  plum: {
    label: { ar: "برقوقي", en: "Plum" },
    accent: "#76287F", onAccent: "#FFFFFF", accentSoft: "#F5E8F6", accentInk: "#6A2272",
    bg: "#FAF6FA", surface: "#FFFFFF", line: "#EEE2EE", ink: "#21121F", inkSoft: "#644F62",
  },
  rose: {
    label: { ar: "وردي", en: "Rose" },
    accent: "#AE2156", onAccent: "#FFFFFF", accentSoft: "#FBE8EE", accentInk: "#9C1C4C",
    bg: "#FCF7F8", surface: "#FFFFFF", line: "#F1E1E6", ink: "#25121A", inkSoft: "#6A5059",
  },
  clay: {
    label: { ar: "طيني", en: "Clay" },
    accent: "#9C4320", onAccent: "#FFFFFF", accentSoft: "#F9ECE4", accentInk: "#8A3B1C",
    bg: "#FBF8F5", surface: "#FFFFFF", line: "#EEE4DB", ink: "#24160F", inkSoft: "#66564C",
  },
  slate: {
    label: { ar: "رمادي", en: "Slate" },
    accent: "#2F3B4F", onAccent: "#FFFFFF", accentSoft: "#EBEEF3", accentInk: "#2F3B4F",
    bg: "#F6F7F9", surface: "#FFFFFF", line: "#E2E6EC", ink: "#111827", inkSoft: "#525C6B",
  },
  ocean: {
    label: { ar: "محيطي", en: "Ocean" },
    accent: "#0A5F86", onAccent: "#FFFFFF", accentSoft: "#E2F0F7", accentInk: "#09557A",
    bg: "#F4F8FA", surface: "#FFFFFF", line: "#DCE8EE", ink: "#0B1A22", inkSoft: "#4C5F6A",
  },
};

/** Status colours are fixed across themes. No green: "good" is a confident blue with a check icon. */
export const STATUS_TOKENS = {
  good: { fg: "#1F55B3", bg: "#E8F0FC", icon: "check" },
  info: { fg: "#44506A", bg: "#EDF0F5", icon: "info" },
  warning: { fg: "#9A4A06", bg: "#FDF1E2", icon: "warning" },
  danger: { fg: "#B3261E", bg: "#FCE9E7", icon: "warning" },
} as const;

export function themeVars(name: ThemeName): Record<string, string> {
  const t = THEME_TOKENS[name] ?? THEME_TOKENS.navy;
  return {
    "--p-accent": t.accent,
    "--p-on-accent": t.onAccent,
    "--p-accent-soft": t.accentSoft,
    "--p-accent-ink": t.accentInk,
    "--p-bg": t.bg,
    "--p-surface": t.surface,
    "--p-line": t.line,
    "--p-ink": t.ink,
    "--p-ink-soft": t.inkSoft,
  };
}
