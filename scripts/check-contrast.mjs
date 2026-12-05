// Verifies every theme and status colour pair meets its WCAG threshold.
// Run: node scripts/check-contrast.mjs
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/lib/themes.ts", import.meta.url), "utf8");

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

let failures = 0;
const check = (name, a, b, min) => {
  const r = ratio(a, b);
  const ok = r >= min;
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(30)} ${r.toFixed(2)} (min ${min})`);
};

const themeRe = /(\w+): \{\s*label:[^}]+\},\s*([\s\S]*?)\n  \},/g;
const field = (block, key) => block.match(new RegExp(`${key}: "(#[0-9A-Fa-f]{6})"`))[1];
for (const [, name, body] of src.matchAll(themeRe)) {
  check(`${name} on-accent/accent`, field(body, "onAccent"), field(body, "accent"), 4.5);
  check(`${name} accent/bg`, field(body, "accent"), field(body, "bg"), 4.5);
  check(`${name} accentInk/accentSoft`, field(body, "accentInk"), field(body, "accentSoft"), 4.5);
  check(`${name} ink/bg`, field(body, "ink"), field(body, "bg"), 7);
  check(`${name} inkSoft/bg`, field(body, "inkSoft"), field(body, "bg"), 4.5);
  check(`${name} inkSoft/surface`, field(body, "inkSoft"), field(body, "surface"), 4.5);
}
const statusRe = /(\w+): \{ fg: "(#\w{6})", bg: "(#\w{6})"/g;
for (const [, name, fg, bg] of src.matchAll(statusRe)) check(`status ${name}`, fg, bg, 4.5);

if (failures) {
  console.error(`\n${failures} pair(s) below threshold`);
  process.exit(1);
}
console.log("\nall pairs pass");
