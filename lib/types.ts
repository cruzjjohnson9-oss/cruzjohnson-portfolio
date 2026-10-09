// Shared types for the sanitized data the site renders. The loaders in
// lib/server/ drop every field that never renders (data/SCHEMA.md "What may
// render") before any component sees the data, so nothing outside these
// shapes can leak into a page.

export type Tag = "VERIFIED" | "CLAIMED" | "INFERRED";

export type LaneId = "milestone" | "paid" | "pilot" | "session" | "origin";

export type Tier = "feature" | "node" | "tick";

export type NameMode = "company" | "anonymous";

export type PaymentMethod =
  | "stripe-subscription"
  | "stripe-invoice"
  | "stripe-payment-link"
  | "paper-check"
  | "shopify-payout";

export type ExtraKind = "revenue-share" | "per-install" | "pass-through";

/** A count with its tag and as-of date (oneNumber and figures inside visuals). */
export interface Fig {
  value: number;
  tag: Tag;
  asOf: string;
  approx?: boolean;
}

/** A money amount with its tag and as-of date. */
export interface MoneyFig {
  amount: number;
  approx: boolean;
  tag: Tag;
  asOf: string;
}

export interface Payment {
  date: string;
  dateApprox: boolean;
  amount: number;
  amountApprox: boolean;
  method: PaymentMethod;
  tag: Tag;
}

export interface PricingExtra {
  kind: ExtraKind;
  percent: number | null;
  amount: number | null;
  per: string | null;
}

export interface Pricing {
  setup: number | null;
  monthly: number | null;
  extras: PricingExtra[];
  tag: Tag | null;
  asOf: string | null;
}

/** The deal data a panel may show. Absent entirely when visibility.money is off. */
export interface NodeMoney {
  pricing: Pricing | null;
  payments: Payment[];
  ltvToDate: MoneyFig | null;
}

export type VisualKind =
  | "store-list"
  | "workflow-graph"
  | "phase-strip"
  | "stage-strip"
  | "funnel"
  | "page-map"
  | "schedule-dial"
  | "module-diagram"
  | "privacy-pipeline"
  | "session-outline"
  | "checkpoint-replay";

export interface PortfolioNode {
  slug: string;
  lane: LaneId;
  tier: Tier;
  nameMode: NameMode;
  /** companyName in company mode, anonLabel in anonymous mode. */
  displayName: string;
  anonymous: boolean;
  start: string;
  end: string | null;
  countsInTotal: boolean;
  /** null when the node has none or its visibility.number is off. */
  oneNumber: Fig | null;
  /** null when there is nothing to show or visibility.money is off. */
  money: NodeMoney | null;
  /** true when visibility.money is off: the ledger row shows no amount. */
  moneyWithheld: boolean;
  visualKind: VisualKind | null;
  hasPage: boolean;
}

export interface ByMonthEntry {
  month: string;
  grossIn: number;
  approx: boolean;
  runningTotal: number;
  runningTotalApprox: boolean;
}

export interface Totals {
  asOf: string;
  allTimeGross: MoneyFig;
  unattributed: Payment[];
  byMonth: ByMonthEntry[];
}

export interface Lane {
  id: LaneId;
  order: number;
}

export interface Facts {
  asOf: string;
  owner: string;
  totals: Totals;
  lanes: Lane[];
  nodes: PortfolioNode[];
}

/** One slot of Cruz's words. text is null while he has not written it. */
export interface Slot {
  file: string;
  key: string;
  text: string | null;
}
