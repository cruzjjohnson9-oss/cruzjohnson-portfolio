import type { Metadata } from "next";
import { getFacts } from "@/lib/server/facts";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { formatAmount } from "@/lib/money";
import { formatDate } from "@/lib/dates";
import type { PortfolioNode } from "@/lib/types";
import { SlotInline, slotRenders } from "@/components/SlotText";
import { TagChip } from "@/components/Tag";
import { FigMoney } from "@/components/Fig";
import { Lock } from "@/components/Lock";
import { methodKey } from "@/components/DealBlock";
import { MoneyChart } from "@/components/ledger/MoneyChart";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function generateMetadata(): Metadata {
  return {
    title: slotString(label("title.ledger")),
    description: slotString(label("meta.ledger")),
  };
}

// The ledger (docs/BUILD-SPEC.md section 11): per-node deals, the
// unattributed line, the all-time total, money by month. One row per
// node with countsInTotal true that has payments, in data/facts.json
// order. A node whose visibility.money is off keeps its row with Cruz's
// word for private in place of every amount, and no figure. The
// ledger.stripe-gross and ledger.check lines stay out: data/SCHEMA.md
// does not list those fields as renderable (noted in HANDOFF.md).

function Cell({ labelKey, children }: { labelKey: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="ledger-cell-label">
        <SlotInline slot={label(labelKey)} />
      </span>
      <span>{children}</span>
    </div>
  );
}

function Row({ node }: { node: PortfolioNode }) {
  const name = (
    <p className="flex items-baseline gap-2 font-semibold">
      {node.anonymous ? <Lock /> : null}
      <span>{node.displayName}</span>
      <span className="text-sm text-muted font-normal">
        <SlotInline slot={label(`lane.${node.lane}`)} />
      </span>
    </p>
  );

  if (node.moneyWithheld) {
    const priv = <SlotInline slot={label("ledger.private")} />;
    return (
      <li className="ledger-row" data-testid={`ledger-row-${node.slug}`}>
        <div className="ledger-cells">
          <div>{name}</div>
          <Cell labelKey="deal.setup">{priv}</Cell>
          <Cell labelKey="deal.per-month">{priv}</Cell>
          <Cell labelKey="deal.extras">{priv}</Cell>
          <Cell labelKey="deal.paid">{priv}</Cell>
          <Cell labelKey="ledger.col.tag">{priv}</Cell>
        </div>
      </li>
    );
  }

  const money = node.money;
  if (!money) return null;
  const { pricing, payments, ltvToDate } = money;

  return (
    <li className="ledger-row" data-testid={`ledger-row-${node.slug}`}>
      <div className="ledger-cells">
        <div>{name}</div>
        <Cell labelKey="deal.setup">
          {pricing?.setup !== null && pricing?.setup !== undefined ? (
            <span className="num">{formatAmount(pricing.setup)}</span>
          ) : null}
        </Cell>
        <Cell labelKey="deal.per-month">
          {pricing?.monthly !== null && pricing?.monthly !== undefined ? (
            <span className="num">{formatAmount(pricing.monthly)}</span>
          ) : null}
        </Cell>
        <Cell labelKey="deal.extras">
          {pricing && pricing.extras.length > 0 ? (
            <span className="fig-row">
              {pricing.extras.map((extra, i) => (
                <span key={i} className="fig-row">
                  {extra.percent !== null ? <span className="num">{`${extra.percent}%`}</span> : null}
                  {extra.amount !== null ? (
                    <span className="num">{formatAmount(extra.amount)}</span>
                  ) : null}
                  <SlotInline slot={label(`extra.${extra.kind}`)} />
                </span>
              ))}
            </span>
          ) : null}
        </Cell>
        <Cell labelKey="deal.paid">{ltvToDate ? <FigMoney fig={ltvToDate} /> : null}</Cell>
        <Cell labelKey="ledger.col.tag">
          {pricing?.tag && pricing.asOf ? (
            <span className="fig-row">
              <TagChip tag={pricing.tag} />
              <span className="fig-asof">
                <SlotInline slot={label("common.asof")} /> {formatDate(pricing.asOf)}
              </span>
            </span>
          ) : null}
        </Cell>
      </div>
      {payments.length > 0 ? (
        <details className="mt-1 text-sm">
          <summary className="summary-control">
            <SlotInline slot={label("deal.payments")} />
          </summary>
          <ul className="list-none p-0 m-0">
            {payments.map((p, i) => {
              const mk = methodKey(p.method);
              return (
                <li key={i} className="fig-row border-t border-line py-1">
                  <span className="num">
                    {p.dateApprox ? (
                      <>
                        <SlotInline slot={label("common.approx")} />{" "}
                      </>
                    ) : null}
                    {formatDate(p.date)}
                  </span>
                  <span className="num">
                    {p.amountApprox ? (
                      <>
                        <SlotInline slot={label("common.approx")} />{" "}
                      </>
                    ) : null}
                    {formatAmount(p.amount)}
                  </span>
                  {mk ? <SlotInline slot={label(mk)} /> : null}
                  <TagChip tag={p.tag} />
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}
    </li>
  );
}

export default function LedgerPage() {
  const facts = getFacts();
  const rows = facts.nodes.filter(
    (n) =>
      n.countsInTotal &&
      ((n.money !== null && n.money.payments.length > 0) || n.moneyWithheld),
  );
  const anyLock = rows.some((n) => n.anonymous);
  const difference = label("ledger.difference");
  const notSubtracted = label("ledger.not-subtracted");
  const withheld = label("ledger.withheld");

  return (
    <>
      <SiteHeader isHome={false} />
      <main id="main" className="page-gutter site-main pb-12">
        <h1 className="text-xl font-semibold">
          <SlotInline slot={label("ledger.heading")} />
        </h1>
        <p className="text-muted mt-1 fig-row">
          <SlotInline slot={label("ledger.line")} />
          <span className="fig-asof">
            <SlotInline slot={label("common.asof")} /> {formatDate(facts.totals.asOf)}
          </span>
        </p>

        <div className="ledger-head ledger-cells mt-6 text-sm text-muted">
          <div>
            <SlotInline slot={label("ledger.col.client")} />
          </div>
          <div>
            <SlotInline slot={label("deal.setup")} />
          </div>
          <div>
            <SlotInline slot={label("deal.per-month")} />
          </div>
          <div>
            <SlotInline slot={label("deal.extras")} />
          </div>
          <div>
            <SlotInline slot={label("deal.paid")} />
          </div>
          <div>
            <SlotInline slot={label("ledger.col.tag")} />
          </div>
        </div>
        <ul className="list-none p-0 m-0">
          {rows.map((n) => (
            <Row key={n.slug} node={n} />
          ))}
        </ul>

        {/* The unattributed line: shaped like a payment, never a node. */}
        {facts.totals.unattributed.map((p, i) => (
          <p key={i} className="fig-row border-t border-line py-3" data-testid="ledger-unattributed">
            <SlotInline slot={label("ledger.unattributed")} />
            <span className="num">
              {p.dateApprox ? (
                <>
                  <SlotInline slot={label("common.approx")} />{" "}
                </>
              ) : null}
              {formatDate(p.date)}
            </span>
            <span className="num">
              {p.amountApprox ? (
                <>
                  <SlotInline slot={label("common.approx")} />{" "}
                </>
              ) : null}
              {formatAmount(p.amount)}
            </span>
            {methodKey(p.method) ? <SlotInline slot={label(methodKey(p.method) as string)} /> : null}
            <TagChip tag={p.tag} />
          </p>
        ))}

        <p className="fig-row border-t-2 border-control pt-3 mt-2" data-testid="ledger-total">
          <SlotInline slot={label("ledger.total")} />
          <FigMoney fig={facts.totals.allTimeGross} big />
        </p>

        {slotRenders(difference) ? (
          <p className="mt-2 text-sm text-muted prose-measure">
            <SlotInline slot={difference} />
          </p>
        ) : null}

        {slotRenders(notSubtracted) ? (
          <p className="mt-2 text-sm text-muted prose-measure">
            <SlotInline slot={notSubtracted} />
          </p>
        ) : null}

        {anyLock && slotRenders(withheld) ? (
          <p className="mt-2 text-sm text-muted fig-row">
            <Lock />
            <SlotInline slot={withheld} />
          </p>
        ) : null}

        <MoneyChart />
      </main>
      <SiteFooter />
    </>
  );
}
