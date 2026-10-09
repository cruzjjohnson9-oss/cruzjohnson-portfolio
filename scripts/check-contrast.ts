// check:contrast. Computes the WCAG 2.2 contrast ratio for every text
// and background token pair, the focus ring and the chart marks, from
// the tokens in app/globals.css, and prints a table for the PR. Contrast
// is computed, never eyeballed (CLAUDE.md): at least 4.5:1 for text,
// 3:1 for large text, controls, focus rings and chart marks.

import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

const tokens = new Map<string, string>();
const themeBlock = css.split("@theme")[1]?.split("}")[0] ?? "";
for (const m of themeBlock.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) {
  const name = m[1];
  const value = m[2];
  if (name && value) tokens.set(name, value.toLowerCase());
}

function luminance(hex: string): number {
  const c = hex.replace("#", "");
  const parts = [0, 2, 4].map((i) => {
    const u = parseInt(c.slice(i, i + 2), 16) / 255;
    return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
  });
  const [r, g, b] = parts as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const t = (name: string): string => {
  const v = tokens.get(name);
  if (!v) throw new Error(`token --color-${name} missing from @theme`);
  return v;
};

interface Pair {
  use: string;
  fg: string;
  bg: string;
  minimum: number;
}

const WHITE = "#ffffff";

const pairs: Pair[] = [
  { use: "body text (ink on paper)", fg: t("ink"), bg: t("paper"), minimum: 4.5 },
  { use: "secondary text (muted on paper)", fg: t("muted"), bg: t("paper"), minimum: 4.5 },
  { use: "accent text and links (accent on paper)", fg: t("accent"), bg: t("paper"), minimum: 4.5 },
  { use: "bar labels (ink on wash)", fg: t("ink"), bg: t("wash"), minimum: 4.5 },
  { use: "hover text (accent on wash)", fg: t("accent"), bg: t("wash"), minimum: 4.5 },
  { use: "slot marker text (ink on marker-bg)", fg: t("ink"), bg: t("marker-bg"), minimum: 4.5 },
  { use: "form input text (ink on white)", fg: t("ink"), bg: WHITE, minimum: 4.5 },
  { use: "tag words (muted on paper, small caps)", fg: t("muted"), bg: t("paper"), minimum: 4.5 },
  { use: "control borders (control on paper)", fg: t("control"), bg: t("paper"), minimum: 3 },
  { use: "control borders on wash", fg: t("control"), bg: t("wash"), minimum: 3 },
  { use: "control borders on white", fg: t("control"), bg: WHITE, minimum: 3 },
  { use: "focus ring (accent on paper)", fg: t("accent"), bg: t("paper"), minimum: 3 },
  { use: "focus ring (accent on wash)", fg: t("accent"), bg: t("wash"), minimum: 3 },
  { use: "focus ring (accent on marker-bg)", fg: t("accent"), bg: t("marker-bg"), minimum: 3 },
  { use: "chart marks and lock (accent on paper)", fg: t("accent"), bg: t("paper"), minimum: 3 },
  { use: "svg lines (control on paper)", fg: t("control"), bg: t("paper"), minimum: 3 },
];

let failures = 0;
console.log("| Use | Foreground | Background | Ratio | Minimum | Pass |");
console.log("|---|---|---|---|---|---|");
for (const p of pairs) {
  const r = ratio(p.fg, p.bg);
  const pass = r >= p.minimum;
  if (!pass) failures += 1;
  console.log(
    `| ${p.use} | ${p.fg} | ${p.bg} | ${r.toFixed(2)}:1 | ${p.minimum}:1 | ${pass ? "yes" : "NO"} |`,
  );
}

// Decorative hairlines carry no information and no minimum; printed for
// completeness.
console.log(`| hairlines, decorative (line on paper) | ${t("line")} | ${t("paper")} | ${ratio(t("line"), t("paper")).toFixed(2)}:1 | none | yes |`);

if (failures > 0) {
  console.error(`check:contrast failed (${failures} pairs under minimum)`);
  process.exit(1);
}
console.log("check:contrast passed");
