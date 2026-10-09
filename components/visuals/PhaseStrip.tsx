import type { PhaseStripData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { ReplayGroup } from "./Replay";
import { slotString } from "@/lib/slots";
import { AsFound, SvgText, VisList, VisListItem, WorkingLabel, animVars } from "./shared";

// The nine phases of the cold-email pipeline, named from the real phase
// scripts, then the later short run, the week-1 send figures and the
// outcome figures, each with its tag, then the end date. Replay lights
// the phases in order, then the figures appear. Never a reply count or
// rate: the week-1 reports disagree (data/facts.json guardrails).

const ROW_H = 30;

export function PhaseStrip({ data }: { data: PhaseStripData }) {
  const { phases, shortRun, week1Send, outcome, end } = data;
  const stripHeight = phases.length * ROW_H + 46;
  const figStart = phases.length + 1;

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
            {phases.map((p, i) => (
              <g
                key={p.number}
                className="anim-step"
                style={animVars(i, "0.25s")}
              >
                <rect
                  x={28}
                  y={6 + i * ROW_H}
                  width={300}
                  height={ROW_H - 8}
                  className="svg-box"
                  rx={2}
                />
                <SvgText x={10} y={6 + i * ROW_H + 15} text={String(p.number)} muted size={11} />
                <text
                  x={36}
                  y={6 + i * ROW_H + 15}
                  fontSize={11}
                  className="svg-working-text"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {p.script}
                </text>
                {i < phases.length - 1 ? (
                  <line
                    x1={178}
                    y1={6 + i * ROW_H + ROW_H - 8}
                    x2={178}
                    y2={6 + (i + 1) * ROW_H}
                    className="svg-line"
                  />
                ) : null}
              </g>
            ))}
            {/* The later short run: the phases it kept, as filled squares. */}
            <g
              className="anim-step"
              style={animVars(phases.length, "0.25s")}
            >
              {phases.map((p, i) => {
                const kept = shortRun.phases.includes(p.number);
                const x = 28 + i * 24;
                const y = phases.length * ROW_H + 14;
                return (
                  <g key={p.number}>
                    <rect
                      x={x}
                      y={y}
                      width={16}
                      height={16}
                      className={kept ? "svg-accent-fill" : "svg-box"}
                      rx={2}
                    />
                    <SvgText x={x + 8} y={y + 28} text={String(p.number)} anchor="middle" muted size={9} />
                  </g>
                );
              })}
            </g>
          </svg>
          <dl className="mt-3 grid gap-1 text-sm">
            <div
              className="fig-row anim-step"
              style={animVars(figStart, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.sent")} />
              </dt>
              <dd>
                <FigCount fig={week1Send.prospectsContacted} />
              </dd>
            </div>
            <div
              className="fig-row anim-step"
              style={animVars(figStart + 1, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.domains")} />
              </dt>
              <dd>
                <FigCount fig={week1Send.sendingDomains} />
              </dd>
            </div>
            <div
              className="fig-row anim-step"
              style={animVars(figStart + 2, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.inboxes")} />
              </dt>
              <dd>
                <FigCount fig={week1Send.inboxes} />
              </dd>
            </div>
            <div
              className="fig-row anim-step"
              style={animVars(figStart + 3, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.meetings")} />
              </dt>
              <dd>
                <FigCount fig={week1Send.meetingsBooked} />
              </dd>
            </div>
            <div
              className="fig-row anim-step"
              style={animVars(figStart + 4, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.outcome")} />
              </dt>
              <dd className="fig-row">
                <span className="fig-row">
                  <FigCount fig={outcome.deals} />
                  <SlotInline slot={label("visual.evolv.deals")} />
                </span>
                <span className="fig-row">
                  <FigCount fig={outcome.salesConversations} />
                  <SlotInline slot={label("visual.evolv.conversations")} />
                </span>
              </dd>
            </div>
            <div
              className="fig-row anim-step"
              style={animVars(figStart + 5, "0.25s")}
            >
              <dt>
                <SlotInline slot={label("visual.evolv.ended")} />
              </dt>
              <dd className="num">{formatDate(end.date)}</dd>
            </div>
          </dl>
        </ReplayGroup>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {phases.map((p) => (
            <VisListItem key={p.number}>
              <span className="fig-row">
                <span className="num">{p.number}</span>
                <AsFound text={p.script} mono />
                <WorkingLabel text={p.workingLabel} />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              {shortRun.phases.map((n) => (
                <span key={n} className="num">
                  {n}
                </span>
              ))}
            </span>
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.sent")} /> <FigCount fig={week1Send.prospectsContacted} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.domains")} /> <FigCount fig={week1Send.sendingDomains} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.inboxes")} /> <FigCount fig={week1Send.inboxes} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.meetings")} /> <FigCount fig={week1Send.meetingsBooked} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.outcome")} />{" "}
            <span className="fig-row">
              <FigCount fig={outcome.deals} />
              <SlotInline slot={label("visual.evolv.deals")} />
              <FigCount fig={outcome.salesConversations} />
              <SlotInline slot={label("visual.evolv.conversations")} />
            </span>
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.evolv.ended")} />{" "}
            <span className="num">{formatDate(end.date)}</span>
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
