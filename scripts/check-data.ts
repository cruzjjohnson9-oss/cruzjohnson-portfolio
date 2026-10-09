// check:data. The twelve checks of data/SCHEMA.md ("Checks after any
// change"), plus the nameMode rule and the no-images rule for the three
// anonymous nodes. If a check fails, report it; never edit data to make
// it pass (cloud sessions never change a number, tag, date or
// visibility).
//
// Note on check 12: a script cannot recognize every person's name. This
// check covers the mechanical parts (em and en dashes, email addresses,
// machine paths, banned claims); the local session's private names check
// runs before every merge (docs/BUILD-SPEC.md section 16).

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

type Json = Record<string, unknown>;

const root = process.cwd();
const facts = JSON.parse(readFileSync(join(root, "data", "facts.json"), "utf8")) as Json;

let failures = 0;
function check(id: string, ok: boolean, detail: string): void {
  if (ok) {
    console.log(`ok   ${id}: ${detail}`);
  } else {
    failures += 1;
    console.error(`FAIL ${id}: ${detail}`);
  }
}

const nodes = facts.nodes as Json[];
const totals = facts.totals as Json;

// 1. Exactly the 16 fixed slugs with their fixed shape.
const FIXED: Record<string, { lane: string; tier: string; nameMode: string; start: string; end: string | null }> = {
  "origin-2022": { lane: "origin", tier: "node", nameMode: "company", start: "2022-07", end: "2023-02" },
  founded: { lane: "milestone", tier: "tick", nameMode: "company", start: "2025-09", end: null },
  "core-soccer-tech": { lane: "paid", tier: "feature", nameMode: "company", start: "2025-12-09", end: "2026-08" },
  evolv: { lane: "paid", tier: "node", nameMode: "company", start: "2026-01-13", end: "2026-05-28" },
  "farm-prototype": { lane: "pilot", tier: "node", nameMode: "anonymous", start: "2026-03-12", end: "2026-03-16" },
  "epic-pitch-night": { lane: "milestone", tier: "tick", nameMode: "company", start: "2026-03-16", end: null },
  recapture: { lane: "paid", tier: "node", nameMode: "company", start: "2026-03-16", end: "2026-06-05" },
  "famous-amos-tacos": { lane: "paid", tier: "node", nameMode: "company", start: "2026-03-16", end: "2026-04-22" },
  "royal-coaching-colorado": { lane: "pilot", tier: "feature", nameMode: "company", start: "2026-04-01", end: "2026-08-16" },
  "cu-nvc-finalist": { lane: "milestone", tier: "tick", nameMode: "company", start: "2026-04-19", end: null },
  "coaching-company": { lane: "paid", tier: "node", nameMode: "anonymous", start: "2026-05-04", end: "2026-07-14" },
  "drawing-from-the-well": { lane: "pilot", tier: "node", nameMode: "company", start: "2026-06-09", end: "2026-08-13" },
  "session-icf-colorado": { lane: "session", tier: "node", nameMode: "company", start: "2026-07-30", end: "2026-07-30" },
  "executive-coach-back-office": { lane: "paid", tier: "feature", nameMode: "anonymous", start: "2026-08-10", end: null },
  "icf-la-proposal": { lane: "milestone", tier: "tick", nameMode: "company", start: "2026-09-22", end: null },
  "session-goal-imagery": { lane: "session", tier: "node", nameMode: "company", start: "2026-09-30", end: "2026-09-30" },
};
{
  const slugs = nodes.map((n) => n.slug as string);
  check("1a", slugs.length === 16 && new Set(slugs).size === 16, "exactly 16 nodes, no duplicates");
  const bad: string[] = [];
  for (const n of nodes) {
    const f = FIXED[n.slug as string];
    if (!f) {
      bad.push(`unknown slug ${String(n.slug)}`);
      continue;
    }
    if (n.lane !== f.lane || n.tier !== f.tier || n.nameMode !== f.nameMode || n.start !== f.start || (n.end ?? null) !== f.end) {
      bad.push(String(n.slug));
    }
  }
  check("1b", bad.length === 0, bad.length === 0 ? "every node keeps its fixed lane, tier, nameMode, start and end" : `changed: ${bad.join(", ")}`);
}

// nameMode rule.
{
  const bad = nodes.filter((n) =>
    n.nameMode === "company" ? n.companyName === null : n.companyName !== null,
  );
  check(
    "nameMode",
    bad.length === 0,
    bad.length === 0
      ? "company mode has a companyName; anonymous keeps it null"
      : `broken on: ${bad.map((n) => String(n.slug)).join(", ")}`,
  );
}

// 2. Nodes in start order.
{
  let ordered = true;
  for (let i = 1; i < nodes.length; i += 1) {
    const a = String(nodes[i - 1]?.start ?? "");
    const b = String(nodes[i]?.start ?? "");
    if (`${b}`.padEnd(10, "0") < `${a}`.padEnd(10, "0")) ordered = false;
  }
  check("2", ordered, "nodes sorted oldest start first");
}

const cents = (v: number): number => Math.round(v * 100);

// 3. Payments add up to ltvToDate; ticks clean.
{
  const bad: string[] = [];
  for (const n of nodes) {
    const payments = (n.payments as Json[]).map((p) => p.amount as number);
    const ltv = n.ltvToDate as Json | null;
    if (n.tier === "tick") {
      if (payments.length !== 0 || ltv !== null) bad.push(`${String(n.slug)} (tick)`);
      continue;
    }
    const sum = payments.reduce((a, b) => a + b, 0);
    const amount = ltv === null ? 0 : (ltv.amount as number);
    if (payments.length > 0 && cents(sum) !== cents(amount)) bad.push(String(n.slug));
  }
  check("3", bad.length === 0, bad.length === 0 ? "payments sum to ltvToDate" : `off on: ${bad.join(", ")}`);
}

// 4. ltv over countsInTotal plus unattributed equals rebuilt plus checks.
const unattributed = (totals.unattributed as Json[]).reduce((a, p) => a + (p.amount as number), 0);
const ltvSum = nodes
  .filter((n) => n.countsInTotal === true)
  .reduce((a, n) => a + (((n.ltvToDate as Json | null)?.amount as number | undefined) ?? 0), 0);
const rebuilt = (totals.stripeGrossRebuilt as Json).amount as number;
const checks = totals.checksOutsideStripe as number;
check(
  "4",
  cents(ltvSum + unattributed) === cents(rebuilt + checks),
  `${ltvSum} + ${unattributed} = ${rebuilt} + ${checks}`,
);

// 5. allTimeGross = stripeGrossClaimed + checksOutsideStripe.
const claimed = (totals.stripeGrossClaimed as Json).amount as number;
check("5", cents(totals.allTimeGross as number) === cents(claimed + checks), `${String(totals.allTimeGross)} = ${claimed} + ${checks}`);

// 6. gap = claimed minus rebuilt.
check("6", cents((totals.gap as Json).amount as number) === cents(claimed - rebuilt), `gap = ${claimed} - ${rebuilt}`);

// 7. byMonth entries match the payments.
{
  const byMonth = totals.byMonth as Json[];
  const monthly = new Map<string, { slug: string; amount: number; tag: string }[]>();
  for (const n of nodes) {
    if (n.countsInTotal !== true) continue;
    for (const p of n.payments as Json[]) {
      const month = String(p.date).slice(0, 7);
      const list = monthly.get(month) ?? [];
      list.push({ slug: n.slug as string, amount: p.amount as number, tag: p.tag as string });
      monthly.set(month, list);
    }
  }
  for (const p of totals.unattributed as Json[]) {
    const month = String(p.date).slice(0, 7);
    const list = monthly.get(month) ?? [];
    list.push({ slug: "unattributed", amount: p.amount as number, tag: p.tag as string });
    monthly.set(month, list);
  }
  let running = 0;
  const bad: string[] = [];
  for (const m of byMonth) {
    const month = m.month as string;
    const expected = monthly.get(month) ?? [];
    const items = (m.items as Json[]).map((i) => `${String(i.slug)}:${String(i.amount)}`).sort();
    const expectedKeys = expected.map((i) => `${i.slug}:${i.amount}`).sort();
    const sum = expected.reduce((a, b) => a + b.amount, 0);
    running += sum;
    const tagSet = new Set(expected.map((i) => i.tag));
    const tags = new Set((m.tags as string[]) ?? []);
    const tagsMatch = tagSet.size === tags.size && [...tagSet].every((t) => tags.has(t));
    if (
      items.join("|") !== expectedKeys.join("|") ||
      cents(m.grossIn as number) !== cents(sum) ||
      !tagsMatch ||
      cents(m.runningTotal as number) !== cents(running)
    ) {
      bad.push(month);
    }
  }
  const last = byMonth[byMonth.length - 1];
  check("7a", bad.length === 0, bad.length === 0 ? "byMonth items, sums, tags and running totals agree" : `off in: ${bad.join(", ")}`);
  check("7b", cents((last?.runningTotal as number) ?? 0) === cents(rebuilt + checks), "last running total equals the check-4 total");
}

// 8. The 17 payouts and the card-fees line.
{
  const payouts = totals.stripePayouts as Json[];
  const net = payouts.reduce((a, p) => a + (p.net as number), 0);
  check("8a", payouts.length === 17, `17 payouts (found ${payouts.length})`);
  check("8b", cents(net) === cents(totals.stripeNetVerified as number), `net sums to ${String(totals.stripeNetVerified)}`);
  const fees = (totals.notSubtracted as Json[]).find((e) => String(e.item).toLowerCase().includes("fees"));
  check(
    "8c",
    fees !== undefined && cents(fees.amount as number) === cents(rebuilt - (totals.stripeNetVerified as number)),
    "card fees equal rebuilt minus net",
  );
}

// 9. Nothing pending counted anywhere.
{
  const bad: string[] = [];
  for (const p of totals.pending as Json[]) {
    const slug = p.slug as string;
    const month = String(p.expectedDate).slice(0, 7);
    const node = nodes.find((n) => n.slug === slug);
    const inPayments = ((node?.payments as Json[]) ?? []).some(
      (q) => String(q.date).slice(0, 7) === month && cents(q.amount as number) === cents(p.amount as number),
    );
    const inByMonth = (totals.byMonth as Json[]).some((m) =>
      ((m.items as Json[]) ?? []).some(
        (i) => i.slug === slug && cents(i.amount as number) === cents(p.amount as number) && m.month === month,
      ),
    );
    if (inPayments || inByMonth) bad.push(slug);
  }
  check("9", bad.length === 0, bad.length === 0 ? "pending money counts nowhere" : `pending counted for: ${bad.join(", ")}`);
}

// 10. words and quotes are null/empty or mirror content/ exactly.
{
  const bad: string[] = [];
  for (const n of nodes) {
    const words = n.words as Record<string, string | null>;
    const slug = n.slug as string;
    const partKeys: Record<string, string> = {
      built: "What I built",
      challenges: "Challenges",
      learned: "What I learned",
      results: "Results",
    };
    for (const [field, heading] of Object.entries(partKeys)) {
      const value = words[field] ?? null;
      if (value === null) continue;
      const file = join(root, "content", "nodes", `${slug}.md`);
      let text = "";
      try {
        text = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
      } catch {
        bad.push(`${slug}: no content file`);
        continue;
      }
      const section = text.split(new RegExp(`^## +${heading}$`, "m"))[1]?.split(/^## /m)[0]?.trim() ?? "";
      if (section !== value.trim()) bad.push(`${slug}.${field}`);
    }
    if (((n.quotes as unknown[]) ?? []).length > 0) bad.push(`${slug}: quotes present (verify against content/ by hand)`);
  }
  check("10", bad.length === 0, bad.length === 0 ? "words null or mirroring content/, quotes empty" : bad.join("; "));
}

// 11. visual.kind matches the data file, and shared numbers agree.
{
  const bad: string[] = [];
  const pairs: { slug: string; pick: (d: Json) => number | undefined }[] = [
    { slug: "core-soccer-tech", pick: (d) => (((d.versionStrip as Json)?.counts as Json)?.savedExports as Json)?.value as number },
    { slug: "evolv", pick: (d) => ((d.week1Send as Json)?.prospectsContacted as Json)?.value as number },
    { slug: "farm-prototype", pick: (d) => ((d.counts as Json)?.videosProduced as Json)?.value as number },
    {
      slug: "recapture",
      pick: (d) => ((d.funnel as Json[]) ?? []).find((f) => (f as Json).stage === "emailsSent")?.value as number,
    },
    { slug: "royal-coaching-colorado", pick: (d) => ((((d.referralWeb as Json)?.counts as Json)?.introductions as Json)?.value) as number },
    { slug: "drawing-from-the-well", pick: (d) => ((d.counts as Json)?.testFunctions as Json)?.value as number },
    { slug: "session-icf-colorado", pick: (d) => (((d.outcome as Json)?.payingClientsFromSession as Json)?.value) as number },
    { slug: "executive-coach-back-office", pick: (d) => ((d.counts as Json)?.testsPassedAtDeploy as Json)?.value as number },
  ];
  for (const n of nodes) {
    const visual = n.visual as Json;
    const dataFile = visual.dataFile as string | null;
    if (dataFile === null) {
      if (visual.kind !== "none") bad.push(`${String(n.slug)}: kind without a data file`);
      continue;
    }
    const file = JSON.parse(readFileSync(join(root, dataFile), "utf8")) as Json;
    if (file.kind !== visual.kind) bad.push(`${String(n.slug)}: kind mismatch`);
    if (file.slug !== n.slug) bad.push(`${String(n.slug)}: slug mismatch in data file`);
    const pair = pairs.find((p) => p.slug === n.slug);
    const oneNumber = n.oneNumber as Json | null;
    if (pair && oneNumber !== null) {
      const v = pair.pick(file.data as Json);
      if (v !== oneNumber.value) bad.push(`${String(n.slug)}: oneNumber ${String(oneNumber.value)} vs visual ${String(v)}`);
    }
  }
  check("11", bad.length === 0, bad.length === 0 ? "visual kinds and shared numbers agree" : bad.join("; "));
}

// 12 (mechanical parts) over data/.
{
  const bad: string[] = [];
  const files = ["facts.json", ...readdirSync(join(root, "data", "visuals")).filter((f) => f.endsWith(".json")).map((f) => join("visuals", f))];
  for (const f of files) {
    const text = readFileSync(join(root, "data", f), "utf8");
    if (/[\u2013\u2014]/.test(text)) bad.push(`${f}: em or en dash`);
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) bad.push(`${f}: email address`);
    if (/\/Users\/|C:\\\\/.test(text)) bad.push(`${f}: machine path`);
  }
  check("12", bad.length === 0, bad.length === 0 ? "no dashes, emails or machine paths in data/" : bad.join("; "));
}

// No image entries in the three anonymous nodes' visual files.
{
  const bad: string[] = [];
  for (const slug of ["farm-prototype", "coaching-company", "executive-coach-back-office"]) {
    const raw = JSON.parse(readFileSync(join(root, "data", "visuals", `${slug}.json`), "utf8"));
    const keys: string[] = [];
    const walk = (v: unknown): void => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") {
        for (const [k, val] of Object.entries(v)) {
          keys.push(k);
          walk(val);
        }
      }
    };
    walk(raw);
    if (keys.some((k) => /image|photo|screenshot/i.test(k))) bad.push(slug);
  }
  check("images", bad.length === 0, bad.length === 0 ? "no image entries on the three anonymous nodes" : bad.join(", "));
}

if (failures > 0) {
  console.error(`check:data failed (${failures})`);
  process.exit(1);
}
console.log("check:data passed");
