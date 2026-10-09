import { dayNumber, monthRange } from "./dates";
import type { LaneId, PortfolioNode } from "./types";

// Pure layout math for the timeline. Two segments: a compressed one for
// Jul 2022 to Feb 2023 that holds only origin-2022 (about a tenth of the
// width), an axis break, then a linear month scale from Sep 2025 to the
// end of the month of the top-level asOf (docs/BUILD-SPEC.md section 8).

// The main scale starts at Sep 2025 (docs/BUILD-SPEC.md section 8). The
// compressed origin window comes from the origin node's own dates.
const MAIN_START = dayNumber("2025-09", "start");

const ORIGIN_LEFT = 0;
const ORIGIN_WIDTH = 10;
const BREAK_WIDTH = 3;
const MAIN_LEFT = ORIGIN_WIDTH + BREAK_WIDTH;

export interface PlacedBar {
  node: PortfolioNode;
  left: number;
  width: number;
  ongoing: boolean;
}

export interface PlacedPoint {
  node: PortfolioNode;
  left: number;
}

export interface LaneLayout {
  id: LaneId;
  subRows: PlacedBar[][];
}

export interface TimelineLayout {
  origin: { left: number; width: number };
  axisBreak: { left: number; width: number };
  months: { month: string; left: number; width: number }[];
  ticks: PlacedPoint[];
  sessions: PlacedPoint[];
  lanes: LaneLayout[];
  originBar: PlacedBar;
  /** x positions inside the origin segment, for the unfolded four stores. */
  originScale: (date: string, edge: "start" | "end") => number;
}

function mainScale(asOf: string): { end: number; x: (day: number) => number } {
  const end = dayNumber(asOf.slice(0, 7), "end") + 1;
  const span = end - MAIN_START;
  return {
    end,
    x: (day) => MAIN_LEFT + ((day - MAIN_START) / span) * (100 - MAIN_LEFT),
  };
}

export function buildTimelineLayout(nodes: PortfolioNode[], asOf: string): TimelineLayout {
  const { x } = mainScale(asOf);
  const asOfDay = dayNumber(asOf, "start");

  const originNode = nodes.find((n) => n.slug === "origin-2022");
  if (!originNode) throw new Error("timeline: origin-2022 missing");
  const originStart = dayNumber(originNode.start, "start");
  const originEnd = dayNumber(originNode.end ?? originNode.start, "end") + 1;
  const originX = (day: number): number =>
    ORIGIN_LEFT + ((day - originStart) / (originEnd - originStart)) * ORIGIN_WIDTH;

  const months = monthRange("2025-09", asOf.slice(0, 7)).map((m) => {
    const left = x(dayNumber(m, "start"));
    const right = x(dayNumber(m, "end") + 1);
    return { month: m, left, width: right - left };
  });

  const barFor = (node: PortfolioNode): PlacedBar => {
    const ongoing = node.end === null;
    const startDay = dayNumber(node.start, "start");
    const endDay = ongoing ? asOfDay : dayNumber(node.end as string, "end");
    const left = x(startDay);
    const width = Math.max(x(endDay + 1) - left, 0.4);
    return { node, left, width, ongoing };
  };

  const lanes: LaneLayout[] = (["paid", "pilot"] as const).map((laneId) => {
    const bars = nodes.filter((n) => n.lane === laneId).map(barFor);
    // Bars that overlap in time stack into sub-rows: facts.json order,
    // first sub-row that is free by the bar's start.
    const subRows: PlacedBar[][] = [];
    const rowEnds: number[] = [];
    for (const bar of bars) {
      const startDay = dayNumber(bar.node.start, "start");
      let row = rowEnds.findIndex((end) => startDay > end);
      if (row === -1) {
        row = rowEnds.length;
        subRows.push([]);
        rowEnds.push(0);
      }
      (subRows[row] as PlacedBar[]).push(bar);
      rowEnds[row] = bar.ongoing ? asOfDay : dayNumber(bar.node.end as string, "end");
    }
    return { id: laneId, subRows };
  });

  const ticks: PlacedPoint[] = nodes
    .filter((n) => n.tier === "tick")
    .map((n) => ({ node: n, left: x(dayNumber(n.start, "start")) }));

  const sessions: PlacedPoint[] = nodes
    .filter((n) => n.lane === "session")
    .map((n) => ({ node: n, left: x(dayNumber(n.start, "start")) }));

  const originBar: PlacedBar = {
    node: originNode,
    left: ORIGIN_LEFT,
    width: ORIGIN_WIDTH,
    ongoing: false,
  };

  return {
    origin: { left: ORIGIN_LEFT, width: ORIGIN_WIDTH },
    axisBreak: { left: ORIGIN_WIDTH, width: BREAK_WIDTH },
    months,
    ticks,
    sessions,
    lanes,
    originBar,
    originScale: (date, edge) =>
      ((originX(dayNumber(date, edge) + (edge === "end" ? 1 : 0)) - ORIGIN_LEFT) / ORIGIN_WIDTH) * 100,
  };
}
