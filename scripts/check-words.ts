// check:words. No em or en dash in code, data or content; no banned
// claim from CLAUDE.md's "Banned claims" list in content/, data/, app/,
// components/ or lib/. The list is read from CLAUDE.md so there is one
// copy, and CLAUDE.md itself is skipped. A hit in content/ is a flag for
// Cruz, never a fix.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (["node_modules", ".next", ".git", "out", "test-results", "playwright-report"].includes(entry)) continue;
      yield* walk(full);
    } else {
      yield full;
    }
  }
}

function textFiles(dirs: string[], rootFiles: string[]): string[] {
  const out: string[] = [];
  for (const dir of dirs) {
    try {
      statSync(join(root, dir));
    } catch {
      continue;
    }
    for (const f of walk(join(root, dir))) {
      if (/\.(ts|tsx|mjs|js|json|md|css|svg|txt)$/.test(f)) out.push(f);
    }
  }
  for (const f of rootFiles) {
    try {
      statSync(join(root, f));
      out.push(join(root, f));
    } catch {
      // absent root files are fine
    }
  }
  return out;
}

// The banned list: every quoted string in the bullet lines of CLAUDE.md's
// "Banned claims and node limits" section.
function bannedClaims(): string[] {
  const text = readFileSync(join(root, "CLAUDE.md"), "utf8");
  const section = text.split(/^## Banned claims and node limits$/m)[1]?.split(/^## /m)[0] ?? "";
  const out = new Set<string>();
  for (const line of section.split("\n")) {
    if (!line.startsWith("- ")) continue;
    for (const match of line.matchAll(/"([^"]+)"/g)) {
      const value = match[1];
      if (value) out.add(value);
    }
  }
  return [...out];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const claims = bannedClaims();
if (claims.length === 0) {
  console.error("check:words: could not read the banned list from CLAUDE.md");
  process.exit(1);
}
console.log(`banned list from CLAUDE.md: ${claims.length} entries`);

const claimPatterns = claims.map((c) => {
  const body = escapeRegExp(c);
  const head = /^[\w$]/.test(c) ? "\\b" : "";
  const tail = /[\w$]$/.test(c) ? "\\b" : "";
  return { claim: c, re: new RegExp(`${head}${body}${tail}`, "i") };
});

let failures = 0;

// Em and en dashes: code, data and content. The fonts folder holds
// binary font files plus a license; the license is third-party text and
// is skipped like CLAUDE.md.
const dashFiles = textFiles(
  ["app", "components", "lib", "scripts", "tests", "content", "data"],
  ["proxy.ts", "next.config.ts", "postcss.config.mjs", "eslint.config.mjs", "playwright.config.ts", "package.json", "tsconfig.json", "README.md", "HANDOFF.md"],
).filter((f) => !f.includes(join("app", "fonts")));

for (const f of dashFiles) {
  const text = readFileSync(f, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (/[\u2013\u2014]/.test(line)) {
      failures += 1;
      console.error(`FAIL dash ${relative(root, f)}:${i + 1}`);
    }
  });
}

// Banned claims: content/, data/, app/, components/, lib/.
const claimFiles = textFiles(["content", "data", "app", "components", "lib"], ["proxy.ts"]).filter(
  (f) => !f.includes(join("app", "fonts")),
);

for (const f of claimFiles) {
  const text = readFileSync(f, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    for (const { claim, re } of claimPatterns) {
      if (re.test(line)) {
        failures += 1;
        const where = relative(root, f);
        const flag = where.startsWith("content/") ? " (a flag for Cruz, never a fix)" : "";
        console.error(`FAIL claim "${claim}" in ${where}:${i + 1}${flag}`);
      }
    }
  });
}

if (failures > 0) {
  console.error(`check:words failed (${failures})`);
  process.exit(1);
}
console.log("check:words passed");
