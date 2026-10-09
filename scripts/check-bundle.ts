// check:bundle. After a build, searches .next/static for the values of
// SITE_PASSWORD and GATE_SECRET (when set), every dollar amount from
// data/facts.json as the site prints it, every anonLabel, and every
// content/ value longer than 20 characters. Then checks that no field
// whose visibility is off appears in the HTML of the page or row it
// belongs to. Any hit fails (docs/BUILD-SPEC.md section 16).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const staticDir = join(root, ".next", "static");
const serverApp = join(root, ".next", "server", "app");

if (!existsSync(staticDir) || !existsSync(serverApp)) {
  console.error("check:bundle: run next build first (.next missing)");
  process.exit(1);
}

let failures = 0;
function fail(message: string): void {
  failures += 1;
  console.error(`FAIL ${message}`);
}

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

// Every dollar amount in facts.json, as printed.
const factsRaw = readFileSync(join(root, "data", "facts.json"), "utf8");
const facts = JSON.parse(factsRaw) as Record<string, unknown>;
const amounts = new Set<string>();
const anonLabels = new Set<string>();
(function collect(v: unknown, key: string | null): void {
  if (Array.isArray(v)) {
    v.forEach((x) => collect(x, key));
  } else if (v && typeof v === "object") {
    for (const [k, val] of Object.entries(v)) collect(val, k);
  } else if (typeof v === "number" && key !== null) {
    // Zero amounts stay out of the search: the site never prints a $0
    // deal (the loader drops empty deals), and "$0" appears in vendored
    // JavaScript as a regex replacement token, a false positive.
    if (
      v !== 0 &&
      ["amount", "setup", "monthly", "allTimeGross", "grossIn", "runningTotal", "stripeNetVerified", "checksOutsideStripe", "net"].includes(key)
    ) {
      amounts.add(formatAmount(v));
    }
  } else if (typeof v === "string" && key === "anonLabel") {
    anonLabels.add(v);
  }
})(facts, null);

// Long content values (Cruz's words; empty today).
const longContent = new Set<string>();
function* contentFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* contentFiles(full);
    else if (entry.endsWith(".md")) yield full;
  }
}
for (const f of contentFiles(join(root, "content"))) {
  const raw = readFileSync(f, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const section of raw.split(/^## +/m).slice(1)) {
    const nl = section.indexOf("\n");
    const body = (nl === -1 ? "" : section.slice(nl + 1)).trim();
    if (body.length > 20) longContent.add(body);
  }
}

const secrets: { name: string; value: string }[] = [];
for (const name of ["SITE_PASSWORD", "GATE_SECRET"]) {
  const value = process.env[name];
  if (value) secrets.push({ name, value });
  else console.log(`note: ${name} not set, skipping its bundle search`);
}

// 1. The client bundle holds none of it.
for (const file of walk(staticDir)) {
  if (/\.(woff2|ttf|png|jpg|ico)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const { name, value } of secrets) {
    if (text.includes(value)) fail(`${name} value in ${relative(root, file)}`);
  }
  for (const a of amounts) {
    if (text.includes(a)) fail(`amount ${a} in ${relative(root, file)}`);
  }
  for (const a of anonLabels) {
    if (text.includes(a)) fail(`anonLabel in ${relative(root, file)}`);
  }
  for (const c of longContent) {
    if (text.includes(c)) fail(`content text in ${relative(root, file)}`);
  }
}
console.log(`searched .next/static for ${amounts.size} amounts, ${anonLabels.size} anonLabels, ${longContent.size} long content values, ${secrets.length} secrets`);

// 2. Visibility off stays out of the page or row it belongs to.
function pageHtml(route: string): string | null {
  const file = join(serverApp, `${route}.html`);
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

// executive-coach-back-office: money off (Q6).
{
  const page = pageHtml("work/executive-coach-back-office");
  if (page === null) {
    fail("missing prerendered page for executive-coach-back-office");
  } else {
    for (const a of ["$2,500", "$3,000"]) {
      if (page.includes(a)) fail(`hidden money ${a} on the executive-coach-back-office page`);
    }
    if (page.includes('data-testid="deal"')) fail("deal block rendered on the executive-coach-back-office page");
  }
  const ledger = pageHtml("ledger");
  if (ledger === null) {
    fail("missing prerendered ledger page");
  } else {
    const start = ledger.indexOf('data-testid="ledger-row-executive-coach-back-office"');
    if (start === -1) {
      fail("no private ledger row for executive-coach-back-office");
    } else {
      const rest = ledger.slice(start);
      const nextRow = rest.indexOf("ledger-row-", 60);
      const liEnd = rest.indexOf("</li>");
      const end = Math.min(...[nextRow, liEnd].filter((i) => i !== -1));
      const row = Number.isFinite(end) ? rest.slice(0, end) : rest.slice(0, 4000);
      if (/\$\d/.test(row)) fail("an amount appears in the private ledger row");
    }
  }
}

// origin-2022: number and money off (Q10).
{
  const page = pageHtml("work/origin-2022");
  if (page === null) {
    fail("missing prerendered page for origin-2022");
  } else {
    if (page.includes('data-testid="one-number"')) fail("hidden oneNumber rendered on origin-2022");
    if (page.includes('data-testid="deal"')) fail("deal block rendered on origin-2022");
    for (const hidden of ["112.17", "158.37", "46.2", "52.21", "17.86", "42.1", "29.99"]) {
      if (page.includes(hidden)) fail(`hidden Sock Stop figure ${hidden} on origin-2022`);
    }
  }
}

// The pending October payment counts nowhere.
{
  for (const route of ["index", "ledger", "work/executive-coach-back-office"]) {
    const page = pageHtml(route);
    if (page !== null && page.includes("$3,500")) fail(`pending money shows on ${route}`);
  }
}

if (failures > 0) {
  console.error(`check:bundle failed (${failures})`);
  process.exit(1);
}
console.log("check:bundle passed");
