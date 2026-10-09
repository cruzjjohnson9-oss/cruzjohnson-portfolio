import type { StoreDate, StoreListData } from "@/lib/visual-types";
import type { NameMode } from "@/lib/types";
import { label } from "@/lib/server/content";
import { dayNumber, formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { AsFound, SvgText, VisList, VisListItem, WorkingLabel } from "./shared";

// Cruz's four 2022 Shopify stores (origin-2022). Static, no Replay. The
// graphic is a horizontal span per store across the Jul 2022 to Feb 2023
// window from the file, with a square marker on each dated event. Store
// names are Cruz's own brand names, found in the records (asFound).
// whatItWas and every event are working descriptions, so they render only
// through WorkingLabel until Cruz renames them. The two counts figures
// render with their tags and as-of dates. The hidden Sock Stop figures
// and the tee price never reach this component: the loader drops them,
// and nothing is re-derived here.

const PAD_L = 10;
const PLOT_W = 540;
const TOP = 4;
const ROW_H = 42;

/** One dated event: working event text, the date, and the end date when
 * the event spans days (date, then common.to, then endDate). */
function EventLine({ d }: { d: StoreDate }) {
  return (
    <span className="fig-row">
      <WorkingLabel text={d.event} />
      <span className="num">{formatDate(d.date)}</span>
      {d.endDate !== undefined ? (
        <>
          <SlotInline slot={label("common.to")} />
          <span className="num">{formatDate(d.endDate)}</span>
        </>
      ) : null}
    </span>
  );
}

function StoreEvents({ dates }: { dates: StoreDate[] }) {
  return (
    <ul className="mt-1 grid list-none gap-1 p-0">
      {dates.map((d, j) => (
        <li key={j}>
          <EventLine d={d} />
        </li>
      ))}
    </ul>
  );
}

export function StoreList({ data, nameMode }: { data: StoreListData; nameMode: NameMode }) {
  // The store names are Cruz's own brands and match this node's company
  // name. If the name switch is ever off, show order and dates only
  // (data/visuals/origin-2022.json nameSwitch).
  const showNames = nameMode === "company";
  const stores = [...data.stores].sort((a, b) => a.order - b.order);

  // Day positions for drawing only (BUILD-SPEC section 5): a month-only
  // start reads as the first of that month, a month-only end as the last
  // day of it. No figure is derived from these.
  const d0 = dayNumber(data.period.start, "start");
  const d1 = dayNumber(data.period.end, "end");
  const span = Math.max(1, d1 - d0);
  const x = (date: string): number =>
    PAD_L + ((dayNumber(date, "start") - d0) / span) * PLOT_W;

  const axisY = TOP + stores.length * ROW_H + 6;
  const height = axisY + 24;

  return (
    <>
      <div className="vis-svg-wrap">
        <svg
          aria-hidden="true"
          className="vis-svg"
          viewBox={`0 0 560 ${height}`}
          style={{ maxWidth: 560 }}
        >
          {stores.map((s, i) => {
            const rowTop = TOP + i * ROW_H;
            const lineY = rowTop + 24;
            const xs = s.dates.flatMap((d) =>
              d.endDate !== undefined ? [x(d.date), x(d.endDate)] : [x(d.date)],
            );
            return (
              <g key={s.order}>
                {showNames ? <SvgText x={PAD_L} y={rowTop + 12} text={s.name} size={11} /> : <SvgText x={PAD_L} y={rowTop + 12} text={String(s.order)} size={11} />}
                {xs.length > 0 ? (
                  <line
                    x1={Math.min(...xs)}
                    y1={lineY}
                    x2={Math.max(...xs)}
                    y2={lineY}
                    className="svg-line"
                  />
                ) : null}
                {s.dates.map((d, j) => (
                  <g key={j}>
                    <rect
                      x={x(d.date) - 2.5}
                      y={lineY - 2.5}
                      width={5}
                      height={5}
                      className="svg-accent-fill"
                    />
                    {d.endDate !== undefined ? (
                      <rect
                        x={x(d.endDate) - 2.5}
                        y={lineY - 2.5}
                        width={5}
                        height={5}
                        className="svg-accent-fill"
                      />
                    ) : null}
                  </g>
                ))}
              </g>
            );
          })}
          <line
            x1={PAD_L}
            y1={axisY}
            x2={PAD_L + PLOT_W}
            y2={axisY}
            className="svg-hairline"
          />
          <SvgText
            x={PAD_L}
            y={axisY + 16}
            text={formatDate(data.period.start)}
            muted
            size={10}
          />
          <SvgText
            x={PAD_L + PLOT_W}
            y={axisY + 16}
            text={formatDate(data.period.end)}
            anchor="end"
            muted
            size={10}
          />
        </svg>

        {stores.map((s) => (
          <div key={s.order} className="mt-3 text-sm">
            <p className="fig-row">
              {showNames ? <AsFound text={s.name} /> : <span className="num">{s.order}</span>}
              <WorkingLabel text={s.whatItWas} />
            </p>
            <StoreEvents dates={s.dates} />
          </div>
        ))}

        <dl className="mt-3 grid gap-1 text-sm">
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.origin-2022.stores")} />
            </dt>
            <dd>
              <FigCount fig={data.counts.stores} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.origin-2022.stores-with-sales")} />
            </dt>
            <dd>
              <FigCount fig={data.counts.storesWithSalesOnRecord} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          <VisListItem>
            <span className="fig-row">
              <span className="num">{formatDate(data.period.start)}</span>
              <SlotInline slot={label("common.to")} />
              <span className="num">{formatDate(data.period.end)}</span>
            </span>
          </VisListItem>
          {stores.map((s) => (
            <VisListItem key={s.order}>
              <span className="fig-row">
                <span className="num">{s.order}</span>
                {showNames ? <AsFound text={s.name} /> : null}
                <WorkingLabel text={s.whatItWas} />
              </span>
              <StoreEvents dates={s.dates} />
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={label("visual.origin-2022.stores")} />{" "}
            <FigCount fig={data.counts.stores} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.origin-2022.stores-with-sales")} />{" "}
            <FigCount fig={data.counts.storesWithSalesOnRecord} />
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
