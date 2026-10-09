import type { WorkflowGraphData } from "@/lib/visual-types";
import type { NameMode } from "@/lib/types";
import { label } from "@/lib/server/content";
import { formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { DemoTag } from "@/components/Tag";
import { slotString } from "@/lib/slots";
import { ReplayGroup } from "./Replay";
import { VersionStripCaption } from "./VersionStripCaption";
import { AsFound, SvgText, VisList, VisListItem, animVars } from "./shared";

// The final n8n inquiry workflow for core-soccer-tech: every working step
// as a small rect at its saved canvas position (two steps nearly overlap
// in the saved file and are drawn as found), every connection as a line
// between step centers, and the sticky note at its saved position and
// size with its content as found. Replay walks the invented test inquiry
// along its path to the proposal draft; the server render is the end
// state with the path already highlighted. Under the graph, the version
// strip: saved exports per day across the build window, with the file's
// four markers. Saved file names follow the nameMode switch
// (data/visuals/README.md): fileAnon whenever the node is anonymous.

const VIEW_W = 1160;
const PAD_X = 32;
const GRAPH_TOP = 30;
const GRAPH_H = 330;
const VIEW_H = 400;

const STRIP_W = 1160;
const STRIP_H = 120;
const STRIP_PAD = 36;
const STRIP_BASE = 82;
const STRIP_BAR_MAX = 44;

/**
 * Staggers step-name baselines over up to three lines so names of close
 * neighbors stay apart at font size 9. Positions themselves never move.
 */
function nameLevels(points: { cx: number; cy: number }[]): number[] {
  const placed: { cx: number; cy: number; level: number }[] = [];
  return points.map((pt) => {
    let level = 0;
    while (
      level < 2 &&
      placed.some(
        (p) =>
          p.level === level && Math.abs(p.cy - pt.cy) < 10 && Math.abs(p.cx - pt.cx) < 96,
      )
    ) {
      level += 1;
    }
    placed.push({ cx: pt.cx, cy: pt.cy, level });
    return level;
  });
}

export function WorkflowGraph({
  data,
  nameMode,
}: {
  data: WorkflowGraphData;
  nameMode: NameMode;
}) {
  const { steps, stickyNote, connections, replay, versionStrip } = data;

  const { minX, maxX, minY, maxY } = data.canvas.bounds;
  const kx = (VIEW_W - 2 * PAD_X) / Math.max(1, maxX - minX);
  const ky = GRAPH_H / Math.max(1, maxY - minY);
  const sx = (x: number): number => PAD_X + (x - minX) * kx;
  const sy = (y: number): number => GRAPH_TOP + (y - minY) * ky;

  const stepById = new Map(steps.map((s) => [s.id, s]));
  const center = (id: string): { cx: number; cy: number } | undefined => {
    const s = stepById.get(id);
    if (!s) return undefined;
    return { cx: sx(s.position[0]), cy: sy(s.position[1]) };
  };
  const levels = nameLevels(
    steps.map((s) => ({ cx: sx(s.position[0]), cy: sy(s.position[1]) })),
  );

  const stickyLines = stickyNote.contentAsFound.split("\n");
  const stickyX = sx(stickyNote.position[0]);
  const stickyY = sy(stickyNote.position[1]);

  const days = versionStrip.days;
  const maxExports = days.reduce((m, d) => Math.max(m, d.exports), 1);
  const slot = (STRIP_W - 2 * STRIP_PAD) / Math.max(1, days.length);
  const markerFile = (m: { file: string; fileAnon: string }): string =>
    nameMode === "company" ? m.file : m.fileAnon;

  const inquiryFields = Object.entries(replay.inquiry.fields);

  return (
    <>
      <div className="vis-svg-wrap">
        <ReplayGroup buttonText={slotString(label("visual.replay"))}>
          <p className="mb-1">
            <DemoTag />
          </p>
          <svg
            aria-hidden="true"
            className="vis-svg"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            style={{ maxWidth: VIEW_W }}
          >
            {/* Connections first, so step rects sit on top of the lines. */}
            {connections.map((c) => {
              const from = center(c.from);
              const to = center(c.to);
              if (!from || !to) return null;
              return (
                <line
                  key={`${c.from}>${c.to}`}
                  x1={from.cx}
                  y1={from.cy}
                  x2={to.cx}
                  y2={to.cy}
                  className={c.branch === null ? "svg-hairline" : "svg-line"}
                />
              );
            })}
            {/* The sticky note at its saved position and size, as found. */}
            <g>
              <rect
                x={stickyX}
                y={stickyY}
                width={stickyNote.size.width * kx}
                height={stickyNote.size.height * ky}
                className="svg-box"
                rx={2}
              />
              <text fontSize={9} style={{ fontFamily: "var(--font-mono), monospace" }}>
                {stickyLines.map((line, i) =>
                  line === "" ? null : (
                    <tspan key={i} x={stickyX + 6} y={stickyY + 13 + i * 11}>
                      {line}
                    </tspan>
                  ),
                )}
              </text>
            </g>
            {/* Every working step at its saved canvas position. */}
            {steps.map((s, i) => {
              const cx = sx(s.position[0]);
              const cy = sy(s.position[1]);
              const level = levels[i] ?? 0;
              return (
                <g key={s.id}>
                  <rect
                    x={cx - 8}
                    y={cy - 6}
                    width={16}
                    height={12}
                    className="svg-box"
                    rx={2}
                  />
                  <SvgText x={cx} y={cy + 15 + level * 10} text={s.name} anchor="middle" size={9} />
                </g>
              );
            })}
            {/* The invented test inquiry walks its path step by step under
                [data-playing]; the static end state shows the path lit. */}
            {replay.steps.map((r, i) => {
              const at = center(r.step);
              if (!at) return null;
              return (
                <g key={r.step} className="anim-step" style={animVars(i, "0.3s")}>
                  <rect
                    x={at.cx - 11}
                    y={at.cy - 9}
                    width={22}
                    height={18}
                    rx={2}
                    fill="none"
                    strokeWidth={1.5}
                    className="svg-accent-stroke"
                  />
                  {r.shows === null ? null : (
                    <text
                      x={at.cx}
                      y={at.cy + 46 + (i % 2) * 10}
                      textAnchor="middle"
                      fontSize={9}
                      className="svg-muted"
                      style={{ fontFamily: "var(--font-mono), monospace" }}
                    >
                      {r.shows}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          {/* The invented test inquiry itself: subject and fields. */}
          <div className="mt-3 text-sm">
            <p className="fig-row">
              <DemoTag />
              <AsFound text={replay.inquiry.subject} mono />
            </p>
            <div className="mt-1 grid gap-0.5">
              {inquiryFields.map(([key, value]) => (
                <p key={key} className="fig-row">
                  <AsFound text={key} mono />
                  <AsFound text={String(value)} mono />
                </p>
              ))}
            </div>
          </div>
        </ReplayGroup>

        {/* The version strip: one thin bar per day, saved exports across
            the build window, with the four markers from the file. */}
        <svg
          aria-hidden="true"
          className="vis-svg mt-4"
          viewBox={`0 0 ${STRIP_W} ${STRIP_H}`}
          style={{ maxWidth: STRIP_W }}
        >
          <line
            x1={STRIP_PAD}
            y1={STRIP_BASE}
            x2={STRIP_W - STRIP_PAD}
            y2={STRIP_BASE}
            className="svg-hairline"
          />
          {days.map((d, i) => {
            if (d.exports <= 0) return null;
            const h = (d.exports / maxExports) * STRIP_BAR_MAX;
            return (
              <rect
                key={d.date}
                x={STRIP_PAD + i * slot + slot * 0.15}
                y={STRIP_BASE - h}
                width={Math.max(2, slot * 0.6)}
                height={h}
                className="svg-accent-fill"
              />
            );
          })}
          {versionStrip.markers.map((m) => {
            const idx = days.findIndex((d) => d.date === m.date);
            if (idx === -1) return null;
            const x = STRIP_PAD + idx * slot + slot * 0.45;
            return (
              <g key={m.id}>
                <line x1={x} y1={30} x2={x} y2={STRIP_BASE + 5} className="svg-line" />
                <SvgText x={x} y={24} text={String(m.steps)} anchor="middle" size={9} />
              </g>
            );
          })}
          <SvgText
            x={STRIP_PAD}
            y={STRIP_H - 12}
            text={formatDate(versionStrip.window.from)}
            muted
            size={10}
          />
          <SvgText
            x={STRIP_W - STRIP_PAD}
            y={STRIP_H - 12}
            text={formatDate(versionStrip.window.to)}
            anchor="end"
            muted
            size={10}
          />
        </svg>
        <p className="fig-row mt-2 text-sm">
          <SlotInline slot={label("visual.core-soccer-tech.saves")} />
          <FigCount fig={versionStrip.counts.savedExports} />
        </p>
        <div className="mt-1 grid gap-0.5 text-sm">
          {versionStrip.markers.map((m) => (
            <p key={m.id} className="fig-row">
              <span className="num">{formatDate(m.date)}</span>
              <AsFound text={markerFile(m)} mono />
              <span className="num">{m.steps}</span>
              <SlotInline slot={label("visual.core-soccer-tech.steps")} />
            </p>
          ))}
        </div>
        <VersionStripCaption slug="core-soccer-tech" />
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {steps.map((s) => (
            <VisListItem key={s.id}>
              <span className="fig-row">
                <AsFound text={s.name} mono />
                <AsFound text={s.n8nType} mono />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <AsFound text={stickyNote.name} mono />
            {stickyLines.map((line, i) =>
              line === "" ? null : (
                <span key={i} className="block">
                  <AsFound text={line} mono />
                </span>
              ),
            )}
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <DemoTag />
              <AsFound text={replay.inquiry.subject} mono />
            </span>
            {inquiryFields.map(([key, value]) => (
              <span key={key} className="block">
                <AsFound text={key} mono />{" "}
                <AsFound text={String(value)} mono />
              </span>
            ))}
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <DemoTag />
              {replay.steps.map((r) => {
                const s = stepById.get(r.step);
                if (!s) return null;
                return (
                  <span key={r.step} className="fig-row">
                    <AsFound text={s.name} mono />
                    {r.shows === null ? null : <AsFound text={r.shows} mono />}
                  </span>
                );
              })}
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.core-soccer-tech.saves")} />
              <FigCount fig={versionStrip.counts.savedExports} />
              <span className="num">{formatDate(versionStrip.window.from)}</span>
              <span className="num">{formatDate(versionStrip.window.to)}</span>
            </span>
          </VisListItem>
          {versionStrip.markers.map((m) => (
            <VisListItem key={m.id}>
              <span className="fig-row">
                <span className="num">{formatDate(m.date)}</span>
                <AsFound text={markerFile(m)} mono />
                <span className="num">{m.steps}</span>
                <SlotInline slot={label("visual.core-soccer-tech.steps")} />
              </span>
            </VisListItem>
          ))}
        </VisList>
      </div>
    </>
  );
}
