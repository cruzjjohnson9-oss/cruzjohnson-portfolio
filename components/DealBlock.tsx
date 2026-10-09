import type { NodeMoney, PaymentMethod } from "@/lib/types";
import { formatAmount } from "@/lib/money";
import { formatDate } from "@/lib/dates";
import { label } from "@/lib/server/content";
import { SlotInline } from "./SlotText";
import { TagChip } from "./Tag";
import { FigMoney } from "./Fig";

// The deal block (docs/BUILD-SPEC.md section 11), behind the password
// like the rest of the site. Order: setup, per month, extras, the price
// tag with its as-of date, paid to date, then the payments. pricing.model
// never renders; a null field renders nothing. deal.months stays unused:
// the site never counts months itself.

export function methodKey(method: PaymentMethod): string | null {
  switch (method) {
    case "stripe-invoice":
      return "method.invoice";
    case "paper-check":
      return "method.check";
    case "stripe-subscription":
    case "stripe-payment-link":
      // method.card describes a card payment through Stripe; used for
      // both, flagged in HANDOFF.md for the local session to confirm.
      return "method.card";
    case "shopify-payout":
      // Only origin-2022 has these, and its money is off (Q10), so this
      // never renders today. No slot exists for it yet.
      return null;
  }
}

export function DealBlock({
  money,
  headingLevel,
}: {
  money: NodeMoney;
  headingLevel?: "h2" | "h3";
}) {
  const { pricing, payments, ltvToDate } = money;
  const Heading = headingLevel ?? "h3";
  return (
    <section className="node-section" data-testid="deal">
      <Heading>
        <SlotInline slot={label("deal.heading")} />
      </Heading>
      <dl className="deal-grid">
        {pricing?.setup !== null && pricing?.setup !== undefined ? (
          <>
            <dt>
              <SlotInline slot={label("deal.setup")} />
            </dt>
            <dd className="num">{formatAmount(pricing.setup)}</dd>
          </>
        ) : null}
        {pricing?.monthly !== null && pricing?.monthly !== undefined ? (
          <>
            <dt>
              <SlotInline slot={label("deal.per-month")} />
            </dt>
            <dd className="num">{formatAmount(pricing.monthly)}</dd>
          </>
        ) : null}
        {pricing && pricing.extras.length > 0 ? (
          <>
            <dt>
              <SlotInline slot={label("deal.extras")} />
            </dt>
            <dd>
              <ul className="list-none p-0 m-0">
                {pricing.extras.map((extra, i) => (
                  <li key={i} className="fig-row">
                    {extra.percent !== null ? (
                      <span className="num">{`${extra.percent}%`}</span>
                    ) : null}
                    {extra.amount !== null ? (
                      <span className="num">{formatAmount(extra.amount)}</span>
                    ) : null}
                    <SlotInline slot={label(`extra.${extra.kind}`)} />
                  </li>
                ))}
              </ul>
            </dd>
          </>
        ) : null}
        {pricing?.tag && pricing.asOf ? (
          <>
            <dt />
            <dd className="fig-row">
              <TagChip tag={pricing.tag} />
              <span className="fig-asof">
                <SlotInline slot={label("common.asof")} /> {formatDate(pricing.asOf)}
              </span>
            </dd>
          </>
        ) : null}
        {ltvToDate ? (
          <>
            <dt>
              <SlotInline slot={label("deal.paid")} />
            </dt>
            <dd>
              <FigMoney fig={ltvToDate} />
            </dd>
          </>
        ) : null}
      </dl>
      {payments.length > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-muted font-semibold">
            <SlotInline slot={label("deal.payments")} />
          </p>
          <ul className="list-none p-0 m-0 text-sm">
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
        </div>
      ) : null}
    </section>
  );
}
