import type { Fig } from "@/lib/types";
import type { FunnelData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { formatDate } from "@/lib/dates";
import { formatCount } from "@/lib/money";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { ReplayGroup } from "./Replay";
import { slotString } from "@/lib/slots";
import { SvgText, SvgWorking, VisList, VisListItem, WorkingLabel, animVars } from "./shared";

// The recapture first-week funnel as of the May 12, 2026 snapshot: one
// horizontal bar per stage, each an independent row (emailsSent counts
// every sequence step sent, so it is volume, not a narrower funnel step).
// Width is proportional to the value with a small minimum so 1 and 0 stay
// visible. The exact count sits next to each bar; its tag and as-of date
// render in the figure rows below. Then the two also-reported figures and
// the end date, with the decided date beside it as data. Replay fills the
// bars stage by stage. Final totals are not on record, and nothing here
// presents the snapshot as them: structure only, no words added.

const ROW_H = 30;
const BAR_X = 170;
const BAR_MAX_W = 320;
const BAR_MIN_W = 3;
const BAR_H = 16;

// Funnel stage ids from the data file, mapped to Cruz's label slots.
const STAGE_KEYS: Record<string, string> = {
  leadsLoaded: "visual.recapture.loaded",
  contacted: "visual.recapture.contacted",
  emailsSent: "visual.recapture.sent",
  replies: "visual.recapture.replies",
  repliesFromAPerson: "visual.recapture.replies-person",
};

export function Funnel({ data }: { data: FunnelData }) {
  const { alsoReported, end } = data;

  const stages = data.funnel.map((f, index) => {
    const fig: Fig = { value: f.value, tag: f.tag, asOf: f.asOf };
    return { ...f, index, fig, slotKey: STAGE_KEYS[f.stage] };
  });
  const maxValue = stages.reduce((m, s) => Math.max(m, s.value), 1);
  const height = stages.length * ROW_H + 12;
  const figStart = stages.length;

  return (
    <>
      <div className="vis-svg-wrap">
        <ReplayGroup buttonText={slotString(label("visual.replay"))}>
          <svg
            aria-hidden="true"
            className="vis-svg"
            viewBox={`0 0 560 ${height}`}
            style={{ maxWidth: 560 }}
          >
            {stages.map((s) => {
              const top = 6 + s.index * ROW_H;
              const w = Math.max((s.value / maxValue) * BAR_MAX_W, BAR_MIN_W);
              return (
                <g key={s.stage} className="anim-step" style={animVars(s.index, "0.3s")}>
                  <SvgWorking x={4} y={top + 16} text={s.workingLabel} />
                  <rect
                    x={BAR_X}
                    y={top + 4}
                    width={w}
                    height={BAR_H}
                    rx={2}
                    className="svg-accent-fill anim-grow"
                    style={{ transformBox: "fill-box" }}
                  />
                  <SvgText
                    x={BAR_X + w + 8}
                    y={top + 16}
                    text={formatCount(s.value)}
                    size={11}
                  />
                </g>
              );
            })}
          </svg>
          <dl className="mt-3 grid gap-1 text-sm">
            {stages.map((s) => (
              <div
                key={s.stage}
                className="fig-row anim-step"
                style={animVars(s.index, "0.3s")}
              >
                <dt>
                  {s.slotKey !== undefined ? (
                    <SlotInline slot={label(s.slotKey)} />
                  ) : (
                    <WorkingLabel text={s.workingLabel} />
                  )}
                </dt>
                <dd>
                  <FigCount fig={s.fig} />
                </dd>
              </div>
            ))}
            <div className="fig-row anim-step" style={animVars(figStart, "0.3s")}>
              <dt>
                <SlotInline slot={label("visual.recapture.auto-replies")} />
              </dt>
              <dd>
                <FigCount fig={alsoReported.autoRepliesAndOutOfOffice} />
              </dd>
            </div>
            <div className="fig-row anim-step" style={animVars(figStart + 1, "0.3s")}>
              <dt>
                <SlotInline slot={label("visual.recapture.bounces")} />
              </dt>
              <dd>
                <FigCount fig={alsoReported.bounces} />
              </dd>
            </div>
            <div className="fig-row anim-step" style={animVars(figStart + 2, "0.3s")}>
              <dt>
                <SlotInline slot={label("visual.recapture.ended")} />
              </dt>
              <dd className="fig-row">
                <span className="num">{formatDate(end.stopped)}</span>
                <span className="num text-sm text-muted">{formatDate(end.decided)}</span>
              </dd>
            </div>
          </dl>
        </ReplayGroup>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {stages.map((s) => (
            <VisListItem key={s.stage}>
              <span className="fig-row">
                {s.slotKey !== undefined ? <SlotInline slot={label(s.slotKey)} /> : null}
                <WorkingLabel text={s.workingLabel} />
                <FigCount fig={s.fig} />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={label("visual.recapture.auto-replies")} />{" "}
            <FigCount fig={alsoReported.autoRepliesAndOutOfOffice} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.recapture.bounces")} />{" "}
            <FigCount fig={alsoReported.bounces} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.recapture.ended")} />{" "}
            <span className="fig-row">
              <span className="num">{formatDate(end.stopped)}</span>
              <span className="num text-sm text-muted">{formatDate(end.decided)}</span>
            </span>
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
