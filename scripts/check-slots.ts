// check:slots. Lists every empty slot and every workingLabel still on a
// page, by page. With --release it fails if any required slot is empty
// or any workingLabel remains (docs/BUILD-SPEC.md section 12).
//
// Required: every slot a rendered page uses, except the line under
// Cruz's name, captions, footer.line, the tick lines, the About parts
// and the contact labels. Slots for pages that are switched off
// (/privacy today) are not required.
//
// The page registry below mirrors the components by hand. As a guard
// against drift, the script also scans the source for label("...") keys
// and fails if a key used in code is missing from the registry or from
// content/labels.md.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const release = process.argv.includes("--release");

// --- content parsing (same semantics as lib/server/content.ts) ---------

function parseSlots(path: string): Map<string, string | null> {
  const raw = readFileSync(path, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const slots = new Map<string, string | null>();
  for (const section of raw.split(/^## +/m).slice(1)) {
    const nl = section.indexOf("\n");
    const key = (nl === -1 ? section : section.slice(0, nl)).trim();
    const body = (nl === -1 ? "" : section.slice(nl + 1)).trim();
    slots.set(key, body === "" ? null : body);
  }
  return slots;
}

const labels = parseSlots(join(root, "content", "labels.md"));
const home = parseSlots(join(root, "content", "home.md"));
const about = parseSlots(join(root, "content", "about.md"));
const nodeFiles = new Map<string, Map<string, string | null>>();
for (const f of readdirSync(join(root, "content", "nodes"))) {
  if (f.endsWith(".md")) nodeFiles.set(f.replace(/\.md$/, ""), parseSlots(join(root, "content", "nodes", f)));
}

const facts = JSON.parse(readFileSync(join(root, "data", "facts.json"), "utf8")) as {
  nodes: {
    slug: string;
    lane: string;
    tier: string;
    oneNumber: unknown;
    payments: { method: string }[];
    pricing: { extras: { kind: string }[] };
    visibility: { number: string; money: string };
    visual: { kind: string };
  }[];
};

// --- the registry -------------------------------------------------------

type Ref = { file: "labels" | "home" | "about" | `nodes/${string}`; key: string };

const NOT_REQUIRED_HOME_KEYS = new Set(["Line under my name"]);
const CAPTION_KEYS = new Set(["Caption for the visual", "Caption for the version strip"]);

function notRequired(ref: Ref): boolean {
  if (ref.file === "labels" && (ref.key === "footer.line" || ref.key.startsWith("contact."))) return true;
  if (ref.file === "home" && (NOT_REQUIRED_HOME_KEYS.has(ref.key) || ref.key.startsWith("Milestone:"))) return true;
  if (ref.file === "about") return true;
  if (ref.file.startsWith("nodes/") && CAPTION_KEYS.has(ref.key)) return true;
  return false;
}

const VISUAL_KEYS: Record<string, string[]> = {
  "origin-2022": ["stores", "stores-with-sales"],
  "core-soccer-tech": ["saves", "steps"],
  evolv: ["sent", "domains", "inboxes", "meetings", "outcome", "deals", "conversations", "ended"],
  "farm-prototype": ["end-state", "videos", "footage", "scripts", "lines", "instructions"],
  recapture: ["loaded", "contacted", "sent", "replies", "replies-person", "auto-replies", "bounces", "ended"],
  "famous-amos-tacos": ["pages", "profile", "planned"],
  "royal-coaching-colorado": [
    "outage", "runs", "fix", "found", "sessions-missed", "introductions",
    "jobs-peak", "jobs-end", "commits", "lines", "tests", "suspended",
  ],
  "coaching-company": ["reused", "new", "also-new", "removed", "live"],
  "drawing-from-the-well": ["gate", "cases", "tests", "test-files", "commits", "sessions-run", "residual-risks"],
  "session-icf-colorado": ["minutes", "playbook-pages", "outcome"],
  "session-goal-imagery": ["planned-minutes"],
  "executive-coach-back-office": ["stops", "resumes", "tests-passed", "test-functions", "lines", "commits"],
};

const MOTION_SLUGS = new Set([
  "core-soccer-tech", "evolv", "farm-prototype", "recapture",
  "royal-coaching-colorado", "drawing-from-the-well", "executive-coach-back-office",
]);
const DEMO_SLUGS = new Set(["core-soccer-tech", "drawing-from-the-well", "executive-coach-back-office"]);

function methodKeyOf(method: string): string | null {
  if (method === "stripe-invoice") return "method.invoice";
  if (method === "paper-check") return "method.check";
  if (method === "stripe-subscription" || method === "stripe-payment-link") return "method.card";
  return null;
}

const l = (key: string): Ref => ({ file: "labels", key });
const h = (key: string): Ref => ({ file: "home", key });
const n = (slug: string, key: string): Ref => ({ file: `nodes/${slug}`, key });

const everyPage: Ref[] = [
  l("nav.skip"), l("nav.menu-open"), l("nav.menu-close"), l("nav.ledger"), l("nav.about"), l("footer.line"),
];

const commonFigureWords: Ref[] = [l("common.approx"), l("common.asof"), l("common.to"), l("common.now"), l("tag.verified"), l("tag.claimed"), l("tag.inferred")];

const pages = new Map<string, Ref[]>();

pages.set("/enter", [l("title.enter"), l("meta.enter"), l("enter.heading"), l("enter.line"), l("enter.field"), l("enter.button")]);
pages.set("/enter/retry", [l("title.enter"), l("meta.enter"), l("enter.heading"), l("enter.line"), l("enter.field"), l("enter.button"), l("enter.error")]);
pages.set("/404", [l("title.notfound"), l("notfound.heading"), l("notfound.line"), l("notfound.link")]);
pages.set("/about", [...everyPage, l("title.about"), l("meta.about"), l("about.heading"),
  ...["Who I am", "How I build", "Before the first client", "Why coaches", "Who helped", "Jobs alongside school", "Tools I built for my own business"].map((k): Ref => ({ file: "about", key: k })),
]);

const homeRefs: Ref[] = [
  ...everyPage, l("title.home"), l("meta.home"),
  h("Line under my name"), h("Legend line"),
  l("home.total.label"), l("home.total.link"), l("home.list.heading"),
  l("timeline.expand"), l("timeline.collapse"), l("lock.spoken"),
  l("lane.milestone"), l("lane.paid"), l("lane.pilot"), l("lane.session"), l("lane.origin"),
  l("legend.deep"), l("legend.short"), l("legend.tick"), l("legend.bar"), l("legend.lock"),
  l("chart.tests.heading"), l("chart.tests.functions"), l("chart.tests.passed"),
  ...commonFigureWords,
  h("Milestone: founded"), h("Milestone: epic-pitch-night"), h("Milestone: cu-nvc-finalist"), h("Milestone: icf-la-proposal"),
];
pages.set("/", homeRefs);

const ledgerRefs: Ref[] = [
  ...everyPage, l("title.ledger"), l("meta.ledger"),
  l("ledger.heading"), l("ledger.line"), l("ledger.col.client"), l("ledger.col.tag"),
  l("deal.setup"), l("deal.per-month"), l("deal.extras"), l("deal.paid"), l("deal.payments"),
  l("ledger.private"), l("ledger.unattributed"), l("ledger.total"), l("ledger.difference"),
  l("ledger.not-subtracted"), l("ledger.withheld"),
  l("chart.money.heading"), l("chart.money.bars"), l("chart.money.line"), l("chart.money.check"),
  l("extra.revenue-share"), l("extra.per-install"), l("extra.pass-through"),
  l("method.card"), l("method.invoice"), l("method.check"),
  l("lock.spoken"),
  ...commonFigureWords,
  ...facts.nodes.filter((nd) => nd.lane !== "origin").map((nd) => l(`lane.${nd.lane}`)),
];
pages.set("/ledger", ledgerRefs);

for (const node of facts.nodes) {
  if (node.tier === "tick") continue;
  const slug = node.slug;
  const refs: Ref[] = [
    ...everyPage, l(`title.work.${slug}`), l(`meta.work.${slug}`), l("nav.back"),
    l(`status.${slug}`), l(`lane.${node.lane}`),
    l("panel.close"), l("panel.prev"), l("panel.next"),
    l("panel.section.built"), l("panel.section.challenges"), l("panel.section.learned"), l("panel.section.results"),
    n(slug, "What I built"), n(slug, "Challenges"), n(slug, "What I learned"), n(slug, "Results"),
    n(slug, "Caption for the visual"), n(slug, "Alt text"),
    l("visual.tag.real"),
    ...commonFigureWords,
  ];
  if (node.oneNumber !== null && node.visibility.number !== "off") refs.push(n(slug, "Words next to the number"));
  if (["farm-prototype", "coaching-company", "executive-coach-back-office"].includes(slug)) refs.push(l("lock.spoken"));
  for (const key of VISUAL_KEYS[slug] ?? []) refs.push(l(`visual.${slug}.${key}`));
  if (MOTION_SLUGS.has(slug)) refs.push(l("visual.replay"));
  if (DEMO_SLUGS.has(slug)) refs.push(l("visual.tag.demo"));
  if (slug === "core-soccer-tech") refs.push(n(slug, "Caption for the version strip"));
  if (node.visibility.money !== "off") {
    const hasMoney = node.payments.length > 0 || node.pricing.extras.length > 0;
    if (hasMoney) {
      refs.push(l("deal.heading"), l("deal.setup"), l("deal.per-month"), l("deal.paid"), l("deal.payments"));
      for (const p of node.payments) {
        const mk = methodKeyOf(p.method);
        if (mk) refs.push(l(mk));
      }
      if (node.pricing.extras.length > 0) refs.push(l("deal.extras"));
      for (const e of node.pricing.extras) refs.push(l(`extra.${e.kind}`));
    }
  }
  pages.set(`/work/${slug}`, refs);
}

// --- resolve and report -------------------------------------------------

function lookup(ref: Ref): { exists: boolean; empty: boolean } {
  const map =
    ref.file === "labels" ? labels : ref.file === "home" ? home : ref.file === "about" ? about : nodeFiles.get(ref.file.slice(6));
  if (!map || !map.has(ref.key)) return { exists: false, empty: true };
  return { exists: true, empty: map.get(ref.key) === null };
}

let missing = 0;
let requiredEmpty = 0;
let emptyTotal = 0;
const seen = new Set<string>();

for (const [page, refs] of pages) {
  const lines: string[] = [];
  for (const ref of refs) {
    const id = `${ref.file}:${ref.key}`;
    const { exists, empty } = lookup(ref);
    if (!exists) {
      missing += 1;
      lines.push(`  MISSING slot heading ${id}`);
      continue;
    }
    if (empty) {
      const required = !notRequired(ref);
      if (!seen.has(id)) emptyTotal += 1;
      if (required && release) {
        requiredEmpty += 1;
        lines.push(`  EMPTY required ${id}`);
      } else if (!release) {
        lines.push(`  empty${required ? "" : " (optional)"} ${id}`);
      }
      seen.add(id);
    }
  }
  if (lines.length > 0) {
    console.log(`${page}`);
    for (const line of lines) console.log(line);
  }
}

// --- source cross-check: every static label("...") key must exist ------

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(ts|tsx)$/.test(entry)) yield full;
  }
}
const usedKeys = new Set<string>();
for (const dir of ["app", "components"]) {
  for (const f of walk(join(root, dir))) {
    const text = readFileSync(f, "utf8");
    for (const m of text.matchAll(/label\("([^"]+)"\)/g)) {
      const key = m[1];
      if (key) usedKeys.add(key);
    }
  }
}
const unknownKeys = [...usedKeys].filter((k) => !labels.has(k));
if (unknownKeys.length > 0) {
  console.error(`label keys used in code but missing from content/labels.md: ${unknownKeys.join(", ")}`);
}

// --- workingLabels still on a page --------------------------------------

// Every working description the components render counts like a
// workingLabel (data/visuals/README.md): the gate fails while any is
// still on a page. Keys that never render (builderNote, basis, rules,
// sources, cause, format, trigger and the rest the loader drops) stay
// out of the scan.
const WORKING_KEYS = new Set([
  "workingLabel", "whatItWas", "event", "outcome", "introducedType",
  "change", "caughtBy", "claim", "duplicateGuard", "rescue", "onError",
  "result", "shows",
]);
const workingByPage = new Map<string, string[]>();
let workingTotal = 0;
for (const node of facts.nodes) {
  if (node.visual.kind === "none") continue;
  const slug = node.slug;
  const raw = JSON.parse(readFileSync(join(root, "data", "visuals", `${slug}.json`), "utf8"));
  const found: string[] = [];
  const walkJson = (v: unknown, hidden: boolean, parentKey: string | null): void => {
    if (Array.isArray(v)) {
      v.forEach((x) => {
        // Strings inside a jobs array under the schedule history are
        // working text too.
        if (typeof x === "string" && parentKey === "jobs" && !hidden) found.push(x);
        else walkJson(x, hidden, parentKey);
      });
    } else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      const nowHidden = hidden || o.showOnSite === false;
      for (const [k, val] of Object.entries(o)) {
        if (WORKING_KEYS.has(k) && typeof val === "string" && val !== "" && !nowHidden) {
          found.push(val);
        } else {
          walkJson(val, nowHidden, k);
        }
      }
    }
  };
  walkJson(raw, false, null);
  if (found.length > 0) {
    workingByPage.set(`/work/${slug}`, found);
    workingTotal += found.length;
  }
}

console.log("");
console.log("workingLabels still on a page (Cruz renames these; the local session decides where his names live):");
for (const [page, list] of workingByPage) {
  console.log(`${page}: ${list.length}`);
  if (!release) for (const w of list) console.log(`  ${w}`);
}

console.log("");
console.log(`empty slots: ${emptyTotal}; workingLabels on pages: ${workingTotal}`);

if (missing > 0 || unknownKeys.length > 0) {
  console.error("check:slots failed: slots or label keys missing");
  process.exit(1);
}
if (release && (requiredEmpty > 0 || workingTotal > 0)) {
  console.error(`check:slots --release failed: ${requiredEmpty} required slots empty, ${workingTotal} workingLabels on pages`);
  process.exit(1);
}
console.log(release ? "check:slots --release passed" : "check:slots passed (report only)");
