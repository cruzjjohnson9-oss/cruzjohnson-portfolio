import type { StageStripData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { ReplayGroup } from "./Replay";
import { slotString } from "@/lib/slots";
import { AsFound, SvgText, SvgWorking, VisList, VisListItem, WorkingLabel, animVars } from "./shared";

// The six stages of the prototype content pipeline, named from the real
// stage scripts, and the honest end state: it never ran, zero videos
// produced, zero footage files received. The stage the data marks stubbed
// draws hollow with a dashed stroke and sits outside the replay: Replay
// lights the built stages in order and stops where the build stopped.
// The farm is never named or placed, and nothing may imply content was
// produced (CLAUDE.md, data/visuals/README.md).

const ROW_H = 34;
const BOX_X = 28;
const BOX_W = 180;
const BOX_H = 24;

export function StageStrip({ data }: { data: StageStripData }) {
  const { builtOn, counts, endState } = data;
  const stages = [...data.stages].sort((a, b) => a.order - b.order);
  const stripHeight = stages.length * ROW_H + 8;

  // Replay order counts only the stages that were actually built; the
  // stubbed stage gets no anim-step and never lights.
  const animIndexOf = (i: number): number =>
    stages.slice(0, i).filter((s) => s.stubbed !== true).length;

  return (
    <>
      <div className="vis-svg-wrap">
        <ReplayGroup buttonText={slotString(label("visual.replay"))}>
          <svg
            aria-hidden="true"
            className="vis-svg"
            viewBox={`0 0 560 ${stripHeight}`}
            style={{ maxWidth: 560 }}
          >
            {stages.map((s, i) => {
              const y0 = 6 + i * ROW_H;
              const stub = s.stubbed === true;
              return (
                <g
                  key={s.order}
                  className={stub ? undefined : "anim-step"}
                  style={stub ? undefined : animVars(animIndexOf(i), "0.3s")}
                >
                  <rect
                    x={BOX_X}
                    y={y0}
                    width={BOX_W}
                    height={BOX_H}
                    className="svg-box"
                    rx={2}
                    style={stub ? { fill: "none", strokeDasharray: "4 3" } : undefined}
                  />
                  <SvgText x={10} y={y0 + 16} text={String(s.order)} muted size={11} />
                  <text
                    x={BOX_X + 8}
                    y={y0 + 16}
                    fontSize={11}
                    className="svg-working-text"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    {s.script}
                  </text>
                  <SvgWorking x={BOX_X + BOX_W + 14} y={y0 + 16} text={s.workingLabel} />
                  {i < stages.length - 1 ? (
                    <line
                      x1={BOX_X + BOX_W / 2}
                      y1={y0 + BOX_H}
                      x2={BOX_X + BOX_W / 2}
                      y2={y0 + ROW_H}
                      className="svg-line"
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>
          <p className="mt-3 text-sm">
            <span className="num">{formatDate(builtOn.date)}</span>
          </p>
          <div className="mt-2 text-sm">
            <p className="mb-1">
              <SlotInline slot={label("visual.farm-prototype.end-state")} />
            </p>
            <dl className="grid gap-1">
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.farm-prototype.videos")} />
                </dt>
                <dd>
                  <FigCount fig={counts.videosProduced} />
                </dd>
              </div>
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.farm-prototype.footage")} />
                </dt>
                <dd>
                  <FigCount fig={counts.footageFilesReceived} />
                </dd>
              </div>
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.farm-prototype.scripts")} />
                </dt>
                <dd>
                  <FigCount fig={counts.pythonScripts} />
                </dd>
              </div>
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.farm-prototype.lines")} />
                </dt>
                <dd>
                  <FigCount fig={counts.pythonLines} />
                </dd>
              </div>
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.farm-prototype.instructions")} />
                </dt>
                <dd>
                  <FigCount fig={counts.instructionFiles} />
                </dd>
              </div>
            </dl>
            <p className="mt-1">
              <span className="num">{formatDate(endState.lastActivity.date)}</span>
            </p>
          </div>
        </ReplayGroup>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {stages.map((s) => (
            <VisListItem key={s.order}>
              <span className="fig-row">
                <span className="num">{s.order}</span>
                <AsFound text={s.script} mono />
                <WorkingLabel text={s.workingLabel} />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="num">{formatDate(builtOn.date)}</span>
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.end-state")} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.videos")} />{" "}
            <FigCount fig={counts.videosProduced} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.footage")} />{" "}
            <FigCount fig={counts.footageFilesReceived} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.scripts")} />{" "}
            <FigCount fig={counts.pythonScripts} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.lines")} />{" "}
            <FigCount fig={counts.pythonLines} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.farm-prototype.instructions")} />{" "}
            <FigCount fig={counts.instructionFiles} />
          </VisListItem>
          <VisListItem>
            <span className="num">{formatDate(endState.lastActivity.date)}</span>
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
