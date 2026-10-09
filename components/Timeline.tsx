import Link from "next/link";
import type { ReactNode } from "react";
import { getFacts } from "@/lib/server/facts";
import { getVisual } from "@/lib/server/visuals";
import { buildTimelineLayout, type PlacedBar } from "@/lib/timeline-layout";
import { formatDate, formatMonthShort, formatYear } from "@/lib/dates";
import { homeSlot, label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import type { PortfolioNode } from "@/lib/types";
import { SlotInline, slotRenders } from "./SlotText";
import { LockGlyph } from "./Lock";
import { FigCount } from "./Fig";
import { TimelineKeyboard } from "./TimelineKeyboard";
import { TickCallout } from "./TickCallout";
import { OriginFold } from "./OriginFold";

// The signature interaction (docs/BUILD-SPEC.md section 8): HTML and CSS,
// with SVG only for the axis break and the lock. Hidden under 768 px and
// with JavaScript off; the plain list is always in the HTML beside it.
// Draw no connection lines between nodes.

function accessibleName(node: PortfolioNode, laneWord: string, lockWord: string | undefined): string {
  const dates =
    node.end === null
      ? `${formatDate(node.start)} ${slotString(label("common.now")) ?? ""}`
      : node.end === node.start
        ? formatDate(node.start)
        : `${formatDate(node.start)} ${slotString(label("common.to")) ?? ""} ${formatDate(node.end)}`;
  const lock = node.anonymous && lockWord !== undefined ? `${lockWord} ` : "";
  return `${lock}${node.displayName}, ${dates}, ${laneWord}`;
}

function BarCallout({ node, laneWord }: { node: PortfolioNode; laneWord: string }) {
  return (
    <span className="tl-bar-callout">
      <span className="block font-semibold">{node.displayName}</span>
      <span className="block num">
        {formatDate(node.start)}{" "}
        {node.end === null ? (
          <SlotInline slot={label("common.now")} />
        ) : node.end === node.start ? null : (
          <>
            <SlotInline slot={label("common.to")} /> {formatDate(node.end)}
          </>
        )}
      </span>
      <span className="block text-muted">{laneWord}</span>
    </span>
  );
}

function NodeBar({
  bar,
  tlIdx,
  laneWord,
  lockWord,
}: {
  bar: PlacedBar;
  tlIdx: number;
  laneWord: string;
  lockWord: string | undefined;
}) {
  const { node } = bar;
  // Label-fit heuristic: the label shows inside the bar only when it
  // fits; otherwise the callout on hover and focus repeats what the
  // accessible name and the plain list already hold.
  const fits = bar.width * 9 >= node.displayName.length * 7 + 28;
  return (
    <Link
      id={`node-link-${node.slug}`}
      href={`/work/${node.slug}`}
      prefetch={false}
      data-tl-idx={tlIdx}
      className={[
        "tl-bar",
        node.tier === "feature" ? "tl-bar-feature" : "",
        bar.ongoing ? "tl-bar-ongoing" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
      aria-label={accessibleName(node, laneWord, lockWord)}
    >
      {node.anonymous ? <LockGlyph /> : null}
      {fits ? <span className="tl-bar-label-in truncate">{node.displayName}</span> : null}
      <BarCallout node={node} laneWord={laneWord} />
    </Link>
  );
}

function OriginStores(): ReactNode {
  const visual = getVisual("origin-2022");
  if (!visual || visual.kind !== "store-list") return null;
  const facts = getFacts();
  const layout = buildTimelineLayout(facts.nodes, facts.asOf);
  return (
    <ul className="list-none p-0 m-0">
      {visual.data.stores.map((store) => {
        const first = store.dates[0]?.date;
        const last = store.dates[store.dates.length - 1]?.date;
        if (first === undefined || last === undefined) return null;
        const left = layout.originScale(first, "start");
        const width = Math.max(layout.originScale(last, "end") - left, 2);
        const originNode = facts.nodes.find((n) => n.slug === "origin-2022");
        const showName = originNode === undefined || originNode.nameMode === "company";
        return (
          <li key={store.order} className="relative h-6">
            <span
              className="absolute top-1 bottom-1 border border-control rounded-sm bg-wash"
              style={{ left: `${left}%`, width: `${width}%` }}
            />
            <span className="relative text-[11px] whitespace-nowrap">
              {showName ? store.name : String(store.order)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Timeline() {
  const facts = getFacts();
  const layout = buildTimelineLayout(facts.nodes, facts.asOf);
  const tlIdx = new Map(facts.nodes.map((n, i) => [n.slug, i]));
  const lockWord = slotString(label("lock.spoken"));
  const laneWordOf = (id: string) => slotString(label(`lane.${id}`)) ?? "";

  const originNode = layout.originBar.node;

  return (
    <div className="timeline-wrap js-only" data-testid="timeline">
      <TimelineKeyboard>
        <div className="tl-grid">
          {/* month gridlines across the lane area */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            {layout.months.map((m) => (
              <span
                key={m.month}
                className="tl-month-line"
                style={{ left: `${m.left}%`, bottom: 0 }}
              />
            ))}
          </div>

          {/* milestones: a thin row of ticks */}
          <div className="tl-lane">
            <p className="tl-lane-label">
              <SlotInline slot={label("lane.milestone")} />
            </p>
            <div className="relative h-9">
              {layout.ticks.map((t) => {
                const tickLine = homeSlot(`Milestone: ${t.node.slug}`);
                return (
                  <TickCallout
                    key={t.node.slug}
                    left={t.left}
                    ariaLabel={accessibleName(t.node, laneWordOf("milestone"), lockWord)}
                    tlIdx={tlIdx.get(t.node.slug) ?? 0}
                  >
                    <span className="block num text-muted">{formatDate(t.node.start)}</span>
                    <span className="block font-semibold">{t.node.displayName}</span>
                    {t.node.oneNumber ? (
                      <span className="block">
                        <FigCount fig={t.node.oneNumber} />
                      </span>
                    ) : null}
                    {slotRenders(tickLine) ? (
                      <span className="block">
                        <SlotInline slot={tickLine} />
                      </span>
                    ) : null}
                  </TickCallout>
                );
              })}
            </div>
          </div>

          {/* paid and pilot lanes with sub-rows for overlaps */}
          {layout.lanes.map((lane) => (
            <div key={lane.id} className="tl-lane">
              <p className="tl-lane-label">
                <SlotInline slot={label(`lane.${lane.id}`)} />
              </p>
              {lane.subRows.map((row, ri) => (
                <div key={ri} className="tl-subrow">
                  {row.map((bar) => (
                    <NodeBar
                      key={bar.node.slug}
                      bar={bar}
                      tlIdx={tlIdx.get(bar.node.slug) ?? 0}
                      laneWord={laneWordOf(lane.id)}
                      lockWord={lockWord}
                    />
                  ))}
                </div>
              ))}
            </div>
          ))}

          {/* sessions: one-day square markers */}
          <div className="tl-lane">
            <p className="tl-lane-label">
              <SlotInline slot={label("lane.session")} />
            </p>
            <div className="tl-subrow tl-subrow-session">
              {layout.sessions.map((s) => (
                <Link
                  key={s.node.slug}
                  id={`node-link-${s.node.slug}`}
                  href={`/work/${s.node.slug}`}
                  prefetch={false}
                  data-tl-idx={tlIdx.get(s.node.slug) ?? 0}
                  className="tl-session-link tl-bar-overflow"
                  style={{ left: `${s.left}%` }}
                  aria-label={accessibleName(s.node, laneWordOf("session"), lockWord)}
                >
                  <BarCallout node={s.node} laneWord={laneWordOf("session")} />
                </Link>
              ))}
            </div>
          </div>

          {/* the compressed 2022 segment with its axis break and fold */}
          <div className="tl-lane">
            <p className="tl-lane-label">
              <SlotInline slot={label("lane.origin")} />
            </p>
            <div className="relative" style={{ minHeight: 44 }}>
              <div style={{ width: `${layout.origin.width}%` }}>
                <Link
                  id="node-link-origin-2022"
                  href="/work/origin-2022"
                  prefetch={false}
                  data-tl-idx={tlIdx.get("origin-2022") ?? 0}
                  className="tl-bar tl-bar-overflow relative block"
                  style={{ left: 0, width: "100%", position: "relative" }}
                  aria-label={accessibleName(originNode, laneWordOf("origin"), lockWord)}
                >
                  <BarCallout node={originNode} laneWord={laneWordOf("origin")} />
                </Link>
                <OriginFold
                  expandText={slotString(label("timeline.expand"))}
                  collapseText={slotString(label("timeline.collapse"))}
                >
                  <OriginStores />
                </OriginFold>
              </div>
              {/* the axis break: two short slanted lines */}
              <svg
                aria-hidden="true"
                className="absolute top-0 h-full"
                style={{ left: `${layout.axisBreak.left}%`, width: `${layout.axisBreak.width}%` }}
                viewBox="0 0 20 40"
                preserveAspectRatio="none"
              >
                <line x1="6" y1="40" x2="12" y2="0" className="svg-line" strokeWidth="1.5" />
                <line x1="10" y1="40" x2="16" y2="0" className="svg-line" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* the axis: origin window dates, then month and year labels */}
          <div className="tl-axis" aria-hidden="true">
            <span className="tl-axis-label" style={{ left: `${layout.origin.width / 2}%` }}>
              {`${formatDate(originNode.start)} `}
              {originNode.end !== null ? formatDate(originNode.end) : null}
            </span>
            {layout.months.map((m, i) => (
              <span key={m.month} className="tl-axis-label" style={{ left: `${m.left + m.width / 2}%` }}>
                {formatMonthShort(m.month)}
                {i === 0 || m.month.endsWith("-01") ? (
                  <span className="block">{formatYear(m.month)}</span>
                ) : null}
              </span>
            ))}
          </div>
        </div>
      </TimelineKeyboard>

      {/* the key under the timeline */}
      <ul className="tl-key list-none p-0 m-0">
        <li className="tl-key-item">
          <span className="tl-key-swatch-feature" aria-hidden="true" />
          <SlotInline slot={label("legend.deep")} />
        </li>
        <li className="tl-key-item">
          <span className="tl-key-swatch-node" aria-hidden="true" />
          <SlotInline slot={label("legend.short")} />
        </li>
        <li className="tl-key-item">
          <span className="tl-key-swatch-tick" aria-hidden="true" />
          <SlotInline slot={label("legend.tick")} />
        </li>
        <li className="tl-key-item">
          <span className="tl-key-swatch-bar" aria-hidden="true" />
          <SlotInline slot={label("legend.bar")} />
        </li>
        <li className="tl-key-item">
          <LockGlyph />
          <SlotInline slot={label("legend.lock")} />
        </li>
      </ul>
    </div>
  );
}
