import { getFacts, getNode } from "@/lib/server/facts";
import { label } from "@/lib/server/content";
import { formatAmount } from "@/lib/money";
import { formatDate, formatMonthShort, formatYear } from "@/lib/dates";
import { slotString } from "@/lib/slots";
import { SlotInline } from "@/components/SlotText";
import { TagChip } from "@/components/Tag";

// Money by month (docs/BUILD-SPEC.md section 11): one bar per byMonth
// entry for its grossIn, a line through each runningTotal, Jan to Oct
// 2026, values as given and never recomputed. The line ends at the last
// runningTotal, never at the headline. No axis tick numbers: every
// number on the site comes from the data. The paper check sits inside
// April's bar as its own segment, using the famous-amos-tacos payment's
// amount and tag.

const W = 640;
const H = 220;
const PLOT_TOP = 18;
const PLOT_BOTTOM = 178;

export function MoneyChart() {
  const facts = getFacts();
  const months = facts.totals.byMonth;
  const approxWord = slotString(label("common.approx"));
  const famous = getNode("famous-amos-tacos");
  const check = famous.money?.payments.find((p) => p.method === "paper-check") ?? null;

  const last = months[months.length - 1];
  const max = Math.max(...months.map((m) => Math.max(m.grossIn, m.runningTotal)));
  const y = (v: number) => PLOT_BOTTOM - (v / max) * (PLOT_BOTTOM - PLOT_TOP);
  const slot = W / months.length;
  const barW = Math.min(34, slot - 18);
  const xMid = (i: number) => i * slot + slot / 2;

  const linePoints = months.map((m, i) => `${xMid(i)},${y(m.runningTotal)}`).join(" ");

  const amountLabel = (value: number, approx: boolean) =>
    `${approx && approxWord !== undefined ? `${approxWord} ` : ""}${formatAmount(value)}`;

  return (
    <section className="mt-8" data-testid="money-chart">
      <h2 className="text-base font-semibold mb-2 fig-row">
        <SlotInline slot={label("chart.money.heading")} />
        <span className="fig-asof font-normal">
          <SlotInline slot={label("common.asof")} /> {formatDate(facts.totals.asOf)}
        </span>
      </h2>
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="vis-svg border border-line rounded-sm">
        <line x1="0" y1={PLOT_BOTTOM} x2={W} y2={PLOT_BOTTOM} className="svg-hairline" />
        {months.map((m, i) => {
          const isApril = m.month === "2026-04";
          const checkInApril = isApril && check !== null ? check.amount : 0;
          const baseIn = m.grossIn - checkInApril;
          const xLeft = xMid(i) - barW / 2;
          return (
            <g key={m.month}>
              {m.grossIn > 0 ? (
                <>
                  <rect
                    x={xLeft}
                    y={y(baseIn)}
                    width={barW}
                    height={PLOT_BOTTOM - y(baseIn)}
                    className="svg-accent-fill"
                  />
                  {checkInApril > 0 ? (
                    <rect
                      x={xLeft}
                      y={y(m.grossIn)}
                      width={barW}
                      height={y(baseIn) - y(m.grossIn)}
                      className="svg-box"
                      strokeDasharray="3 2"
                    />
                  ) : null}
                </>
              ) : null}
              <text
                x={xMid(i)}
                y={y(m.grossIn) - 5}
                textAnchor="middle"
                fontSize={8.5}
                className="svg-muted"
              >
                {amountLabel(m.grossIn, m.approx)}
              </text>
              <text x={xMid(i)} y={PLOT_BOTTOM + 14} textAnchor="middle" fontSize={9}>
                {formatMonthShort(m.month)}
              </text>
              {i === 0 ? (
                <text x={xMid(i)} y={PLOT_BOTTOM + 26} textAnchor="middle" fontSize={9} className="svg-muted">
                  {formatYear(m.month)}
                </text>
              ) : null}
            </g>
          );
        })}
        <polyline points={linePoints} fill="none" className="svg-accent-stroke" strokeWidth="1.5" />
        {months.map((m, i) => (
          <circle key={m.month} cx={xMid(i)} cy={y(m.runningTotal)} r="2" className="svg-accent-fill" />
        ))}
        {last ? (
          <text
            x={Math.min(xMid(months.length - 1), W - 4)}
            y={y(last.runningTotal) - 8}
            textAnchor="end"
            fontSize={9}
          >
            {amountLabel(last.runningTotal, last.runningTotalApprox)}
          </text>
        ) : null}
      </svg>

      <ul className="tl-key list-none p-0 m-0 mt-2">
        <li className="tl-key-item">
          <span
            aria-hidden="true"
            className="inline-block w-4 h-3"
            style={{ background: "var(--color-accent)" }}
          />
          <SlotInline slot={label("chart.money.bars")} />
        </li>
        <li className="tl-key-item">
          <svg aria-hidden="true" width="18" height="8" viewBox="0 0 18 8">
            <line x1="0" y1="4" x2="18" y2="4" className="svg-accent-stroke" strokeWidth="1.5" />
          </svg>
          <SlotInline slot={label("chart.money.line")} />
        </li>
        {check ? (
          <li className="tl-key-item">
            <svg aria-hidden="true" width="18" height="10" viewBox="0 0 18 10">
              <rect x="1" y="1" width="16" height="8" className="svg-box" strokeDasharray="3 2" />
            </svg>
            <SlotInline slot={label("chart.money.check")} />
            <TagChip tag={check.tag} />
          </li>
        ) : null}
      </ul>

      {/* The same months as text, for screen readers and without JavaScript. */}
      <details className="mt-3 text-sm">
        <summary className="summary-control">
          <SlotInline slot={label("chart.money.heading")} />
        </summary>
        <table className="mt-2 w-full max-w-md text-left">
          <thead>
            <tr className="text-muted">
              <th scope="col" />
              <th scope="col" className="font-normal">
                <SlotInline slot={label("chart.money.bars")} />
              </th>
              <th scope="col" className="font-normal">
                <SlotInline slot={label("chart.money.line")} />
              </th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-t border-line">
                <th scope="row" className="num font-normal py-1">
                  {formatMonthShort(m.month)} {formatYear(m.month)}
                </th>
                <td className="num py-1">{amountLabel(m.grossIn, m.approx)}</td>
                <td className="num py-1">{amountLabel(m.runningTotal, m.runningTotalApprox)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
