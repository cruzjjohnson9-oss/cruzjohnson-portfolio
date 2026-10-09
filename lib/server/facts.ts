import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type {
  Facts,
  Lane,
  NodeMoney,
  Payment,
  PortfolioNode,
  Totals,
} from "../types";

// Loads data/facts.json at build time, validates it, and drops every field
// that never renders (data/SCHEMA.md "What may render") plus every field
// whose visibility is off, before any component sees the data. Cloud
// sessions never change a number, tag, date or visibility value there.

const tag = z.enum(["VERIFIED", "CLAIMED", "INFERRED"]);
const dateString = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/);
const visibilityValue = z.enum(["public", "password", "off"]);

const paymentSchema = z.object({
  date: dateString,
  dateApprox: z.boolean(),
  amount: z.number(),
  amountApprox: z.boolean(),
  method: z.enum([
    "stripe-subscription",
    "stripe-invoice",
    "stripe-payment-link",
    "paper-check",
    "shopify-payout",
  ]),
  tag,
});

const extraSchema = z.object({
  kind: z.enum(["revenue-share", "per-install", "pass-through"]),
  percent: z.number().nullable(),
  amount: z.number().nullable(),
  per: z.string().nullable(),
});

const pricingSchema = z.object({
  model: z.enum(["fixed", "at-cost", "free", "retail", "none"]),
  setup: z.number().nullable(),
  monthly: z.number().nullable(),
  extras: z.array(extraSchema.loose()),
  tag: tag.nullable(),
  asOf: dateString.nullable(),
});

const nodeSchema = z.object({
  slug: z.string(),
  lane: z.enum(["milestone", "paid", "pilot", "session", "origin"]),
  tier: z.enum(["feature", "node", "tick"]),
  nameMode: z.enum(["company", "anonymous"]),
  companyName: z.string().nullable(),
  anonLabel: z.string(),
  start: dateString,
  end: dateString.nullable(),
  countsInTotal: z.boolean(),
  pricing: pricingSchema.loose(),
  payments: z.array(paymentSchema.loose()),
  ltvToDate: z
    .object({ amount: z.number(), approx: z.boolean(), tag, asOf: dateString })
    .loose()
    .nullable(),
  oneNumber: z
    .object({ value: z.number(), tag, asOf: dateString })
    .loose()
    .nullable(),
  visual: z.object({
    kind: z.string(),
    dataFile: z.string().nullable(),
  }).loose(),
  visibility: z.object({
    node: visibilityValue,
    number: visibilityValue,
    money: visibilityValue,
  }),
});

const factsSchema = z.object({
  asOf: dateString,
  owner: z.string(),
  totals: z
    .object({
      asOf: dateString,
      allTimeGross: z.number(),
      allTimeGrossApprox: z.boolean(),
      allTimeGrossTag: tag,
      unattributed: z.array(paymentSchema.loose()),
      byMonth: z.array(
        z
          .object({
            month: z.string().regex(/^\d{4}-\d{2}$/),
            grossIn: z.number(),
            approx: z.boolean(),
            runningTotal: z.number(),
            runningTotalApprox: z.boolean(),
          })
          .loose(),
      ),
    })
    .loose(),
  lanes: z.array(
    z.object({ id: z.enum(["milestone", "paid", "pilot", "session", "origin"]), order: z.number() }).loose(),
  ),
  nodes: z.array(nodeSchema.loose()),
});

function toPayment(p: z.infer<typeof paymentSchema>): Payment {
  return {
    date: p.date,
    dateApprox: p.dateApprox,
    amount: p.amount,
    amountApprox: p.amountApprox,
    method: p.method,
    tag: p.tag,
  };
}

function toNode(n: z.infer<typeof nodeSchema>): PortfolioNode {
  const anonymous = n.nameMode === "anonymous";
  if (!anonymous && n.companyName === null) {
    throw new Error(`facts: ${n.slug} is in company mode with no companyName`);
  }
  const displayName = anonymous ? n.anonLabel : (n.companyName as string);

  const numberVisible = n.visibility.number !== "off";
  const moneyVisible = n.visibility.money !== "off";

  let money: NodeMoney | null = null;
  if (moneyVisible) {
    const pricing =
      n.pricing.model === "none" ||
      (n.pricing.setup === null && n.pricing.monthly === null && n.pricing.extras.length === 0)
        ? null
        : {
            setup: n.pricing.setup,
            monthly: n.pricing.monthly,
            extras: n.pricing.extras.map((e) => ({
              kind: e.kind,
              percent: e.percent,
              amount: e.amount,
              per: e.per,
            })),
            tag: n.pricing.tag,
            asOf: n.pricing.asOf,
          };
    const payments = n.payments.map(toPayment);
    const ltv =
      n.ltvToDate === null
        ? null
        : {
            amount: n.ltvToDate.amount,
            approx: n.ltvToDate.approx,
            tag: n.ltvToDate.tag,
            asOf: n.ltvToDate.asOf,
          };
    // A node with no price terms, no payments and nothing paid to date gets
    // no deal block.
    const empty = pricing === null && payments.length === 0 && (ltv === null || ltv.amount === 0);
    money = empty ? null : { pricing, payments, ltvToDate: ltv };
  }

  return {
    slug: n.slug,
    lane: n.lane,
    tier: n.tier,
    nameMode: n.nameMode,
    displayName,
    anonymous,
    start: n.start,
    end: n.end,
    countsInTotal: n.countsInTotal,
    oneNumber:
      numberVisible && n.oneNumber !== null
        ? { value: n.oneNumber.value, tag: n.oneNumber.tag, asOf: n.oneNumber.asOf }
        : null,
    money,
    moneyWithheld: !moneyVisible,
    visualKind:
      n.visual.kind === "none" ? null : (n.visual.kind as PortfolioNode["visualKind"]),
    hasPage: n.tier !== "tick",
  };
}

let cached: Facts | null = null;

export function getFacts(): Facts {
  if (cached) return cached;
  const raw = readFileSync(join(process.cwd(), "data", "facts.json"), "utf8");
  const parsed = factsSchema.parse(JSON.parse(raw));

  const totals: Totals = {
    asOf: parsed.totals.asOf,
    allTimeGross: {
      amount: parsed.totals.allTimeGross,
      approx: parsed.totals.allTimeGrossApprox,
      tag: parsed.totals.allTimeGrossTag,
      asOf: parsed.totals.asOf,
    },
    unattributed: parsed.totals.unattributed.map(toPayment),
    byMonth: parsed.totals.byMonth.map((m) => ({
      month: m.month,
      grossIn: m.grossIn,
      approx: m.approx,
      runningTotal: m.runningTotal,
      runningTotalApprox: m.runningTotalApprox,
    })),
  };

  const lanes: Lane[] = parsed.lanes
    .map((l) => ({ id: l.id, order: l.order }))
    .sort((a, b) => a.order - b.order);

  // visibility.node off removes a node from the timeline, the list, the
  // ledger and generateStaticParams. Its money still counts in the totals,
  // which come precomputed from data/facts.json.
  const nodes = parsed.nodes
    .filter((n) => n.visibility.node !== "off")
    .map(toNode);

  cached = { asOf: parsed.asOf, owner: parsed.owner, totals, lanes, nodes };
  return cached;
}

export function getNode(slug: string): PortfolioNode {
  const node = getFacts().nodes.find((n) => n.slug === slug);
  if (!node) throw new Error(`facts: no node ${slug}`);
  return node;
}

/** The 12 nodes with a page, in data/facts.json order. */
export function nodesWithPages(): PortfolioNode[] {
  return getFacts().nodes.filter((n) => n.hasPage);
}
