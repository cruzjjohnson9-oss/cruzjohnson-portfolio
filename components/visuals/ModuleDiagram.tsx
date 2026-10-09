import type { Slot } from "@/lib/types";
import type { ModuleDiagramData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { dayNumber, formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { slotString } from "@/lib/slots";
import { SvgText, SvgWorking, VisList, VisListItem, WorkingLabel, monoWidth } from "./shared";

// coaching-company (module-diagram). Static, no Replay. Four groups of
// module boxes: inherited from the first platform, new for this client,
// also new per the code listing, and removed from the base (drawn hollow
// and struck with a diagonal hairline). Every module name is a
// workingLabel, so it renders only through SvgWorking or WorkingLabel
// until Cruz renames it. Under the groups, the live bar: the engagement
// span with a short accent segment from go-live to cancellation, and the
// days figure as the only rendered number. Never the company's name, no
// quotes, no screenshots, and no size figures of any kind: the modules
// are never counted into a rendered number (CLAUDE.md,
// data/visuals/README.md).

const X0 = 10;
const X1 = 550;
const BOX_H = 22;
const ROW_GAP = 6;
const BOX_PAD = 10;
const BOX_GAP = 8;

type Module = ModuleDiagramData["inheritedFromFirstPlatform"][number];

interface PlacedBox {
  id: string;
  text: string;
  x: number;
  y: number;
  w: number;
}

/** Flows module boxes left to right, wrapping at the right edge. */
function flowBoxes(mods: Module[], yStart: number): { placed: PlacedBox[]; yEnd: number } {
  const placed: PlacedBox[] = [];
  let x = X0;
  let y = yStart;
  for (const m of mods) {
    const w = Math.min(monoWidth(m.workingLabel, 11) + BOX_PAD, X1 - X0);
    if (x > X0 && x + w > X1) {
      x = X0;
      y += BOX_H + ROW_GAP;
    }
    placed.push({ id: m.id, text: m.workingLabel, x, y, w });
    x += w + BOX_GAP;
  }
  return { placed, yEnd: mods.length > 0 ? y + BOX_H : yStart };
}

/** A group heading inside the SVG: Cruz's label, or its slot marker. */
function SvgHeading({ x, y, slot }: { x: number; y: number; slot: Slot }) {
  if (slot.text !== null) return <SvgText x={x} y={y} text={slot.text} muted size={11} />;
  const marker = slotString(slot);
  if (marker === undefined) return null;
  return <SvgWorking x={x} y={y} text={marker} />;
}

export function ModuleDiagram({ data }: { data: ModuleDiagramData }) {
  const { engagement, liveBar } = data;

  const reusedSlot = label("visual.coaching-company.reused");
  const newSlot = label("visual.coaching-company.new");
  const alsoNewSlot = label("visual.coaching-company.also-new");
  const removedSlot = label("visual.coaching-company.removed");
  const liveSlot = label("visual.coaching-company.live");
  const toSlot = label("common.to");

  const groups = [
    { slot: reusedSlot, mods: data.inheritedFromFirstPlatform, removed: false },
    { slot: newSlot, mods: data.newForThisClient, removed: false },
    { slot: alsoNewSlot, mods: data.alsoNewPerCodeListing, removed: false },
    { slot: removedSlot, mods: data.removedFromBase, removed: true },
  ];

  let cursorY = 18;
  const laidOut = groups.map((g) => {
    const headingY = cursorY;
    const { placed, yEnd } = flowBoxes(g.mods, headingY + 10);
    cursorY = yEnd + 24;
    return { ...g, headingY, placed };
  });

  // Day positions for drawing only; no figure is derived from them.
  const d0 = dayNumber(engagement.start, "start");
  const d1 = Math.max(d0 + 1, dayNumber(engagement.end, "start"));
  const clampDay = (date: string): number =>
    Math.min(Math.max(dayNumber(date, "start"), d0), d1);
  const bx = (date: string): number => X0 + ((clampDay(date) - d0) / (d1 - d0)) * (X1 - X0);
  const clampMid = (x: number): number => Math.min(Math.max(x, 40), 520);

  const topLabelY = cursorY;
  const barY = topLabelY + 8;
  const bottomLabelY = barY + 24;
  const height = bottomLabelY + 6;

  const goLiveX = bx(liveBar.goLive);
  const cancelledX = bx(liveBar.cancelled);

  return (
    <>
      <div className="vis-svg-wrap">
        <svg
          aria-hidden="true"
          className="vis-svg"
          viewBox={`0 0 560 ${height}`}
          style={{ maxWidth: 560 }}
        >
          {laidOut.map((g) => (
            <g key={g.slot.key}>
              <SvgHeading x={X0} y={g.headingY} slot={g.slot} />
              {g.placed.map((b) => (
                <g key={b.id}>
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={BOX_H}
                    className="svg-box"
                    rx={2}
                    style={g.removed ? { fill: "none" } : undefined}
                  />
                  <SvgWorking x={b.x + 5} y={b.y + 15} text={b.text} />
                  {g.removed ? (
                    <line
                      x1={b.x}
                      y1={b.y}
                      x2={b.x + b.w}
                      y2={b.y + BOX_H}
                      className="svg-hairline"
                    />
                  ) : null}
                </g>
              ))}
            </g>
          ))}
          {/* The live bar: the engagement span, then the accent segment
              from go-live to cancellation. */}
          <rect
            x={bx(engagement.start)}
            y={barY}
            width={Math.max(2, bx(engagement.end) - bx(engagement.start))}
            height={10}
            className="svg-box"
            rx={2}
          />
          <rect
            x={goLiveX}
            y={barY}
            width={Math.max(2, cancelledX - goLiveX)}
            height={10}
            className="svg-accent-fill"
            rx={2}
          />
          <SvgText
            x={clampMid(goLiveX)}
            y={topLabelY}
            text={formatDate(liveBar.goLive)}
            anchor="middle"
            muted
            size={9}
          />
          <SvgText
            x={clampMid(cancelledX)}
            y={topLabelY}
            text={formatDate(liveBar.cancelled)}
            anchor="middle"
            muted
            size={9}
          />
          <SvgText
            x={bx(engagement.start)}
            y={bottomLabelY}
            text={formatDate(engagement.start)}
            muted
            size={9}
          />
          <SvgText
            x={bx(engagement.end)}
            y={bottomLabelY}
            text={formatDate(engagement.end)}
            anchor="end"
            muted
            size={9}
          />
        </svg>

        <div className="mt-3 grid gap-1 text-sm">
          <p className="fig-row">
            <span className="num">{formatDate(engagement.start)}</span>
            <SlotInline slot={toSlot} />
            <span className="num">{formatDate(engagement.end)}</span>
          </p>
          <p className="fig-row">
            <SlotInline slot={liveSlot} />
            <FigCount fig={liveBar.days} />
            <span className="num">{formatDate(liveBar.goLive)}</span>
            <SlotInline slot={toSlot} />
            <span className="num">{formatDate(liveBar.cancelled)}</span>
          </p>
        </div>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          <VisListItem>
            <SlotInline slot={reusedSlot} />
          </VisListItem>
          {data.inheritedFromFirstPlatform.map((m) => (
            <VisListItem key={m.id}>
              <WorkingLabel text={m.workingLabel} />
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={newSlot} />
          </VisListItem>
          {data.newForThisClient.map((m) => (
            <VisListItem key={m.id}>
              <WorkingLabel text={m.workingLabel} />
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={alsoNewSlot} />
          </VisListItem>
          {data.alsoNewPerCodeListing.map((m) => (
            <VisListItem key={m.id}>
              <WorkingLabel text={m.workingLabel} />
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={removedSlot} />
          </VisListItem>
          {data.removedFromBase.map((m) => (
            <VisListItem key={m.id}>
              <WorkingLabel text={m.workingLabel} />
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              <span className="num">{formatDate(engagement.start)}</span>
              <SlotInline slot={toSlot} />
              <span className="num">{formatDate(engagement.end)}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={liveSlot} />
              <FigCount fig={liveBar.days} />
              <span className="num">{formatDate(liveBar.goLive)}</span>
              <SlotInline slot={toSlot} />
              <span className="num">{formatDate(liveBar.cancelled)}</span>
            </span>
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
