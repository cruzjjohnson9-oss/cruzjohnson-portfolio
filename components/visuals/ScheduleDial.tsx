import type { ScheduleDialData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { dayNumber, formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { slotString } from "@/lib/slots";
import { ReplayGroup } from "./Replay";
import { SvgText, SvgWorking, VisList, VisListItem, WorkingLabel, animVars } from "./shared";

// The royal-coaching-colorado visual: a 24-hour dial of the scheduler at
// its last commit. Daily jobs are accent dots on the rim at their time;
// each hourly job is a dashed inner ring with a marker at its minute; the
// webhook-driven job sits off the dial in the legend, since it has no
// time of day. Replay sweeps the hand once through the day (6 seconds,
// 0.25s per hour) and each daily dot appears as the hand reaches it; the
// server render is the end state with every dot already lit. Under the
// dial: the schedule's change history, the outage band with its counts
// and dates, the referral web (type and outcome only, no links to any
// other node, per the rules), and the system counts.

const VIEW_W = 660;
const CX = 130;
const CY = 156;
const R = 96;
const LEG_X = 252;
const LEG_TEXT_X = LEG_X + 16;
const LEG_WORK_X = LEG_X + 58;
const LEG_Y0 = 60;
const LEG_DY = 36;

const BAND_W = 560;
const BAND_PAD = 10;

const WEB_W = 660;
const WEB_ROW0 = 36;
const WEB_DY = 50;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** A point on the dial for a time of day, 24 hours to one turn, 0 at the top. */
function clockPoint(hours: number, radius: number): { x: number; y: number } {
  const a = (hours / 24) * 2 * Math.PI;
  return { x: round1(CX + radius * Math.sin(a)), y: round1(CY - radius * Math.cos(a)) };
}

/** A point on an inner ring for a minute of the hour, 60 minutes to one turn. */
function minutePoint(minute: number, radius: number): { x: number; y: number } {
  const a = (minute / 60) * 2 * Math.PI;
  return { x: round1(CX + radius * Math.sin(a)), y: round1(CY - radius * Math.cos(a)) };
}

/** "08:00" as hours since midnight, for angles and replay delays. */
function hourFractionOf(time: string): number {
  const h = Number(time.slice(0, 2));
  const m = Number(time.slice(3, 5));
  return (Number.isFinite(h) ? h : 0) + (Number.isFinite(m) ? m : 0) / 60;
}

/** The minute of an hourly job as data, ":00" or ":15". */
function minuteMark(minute: number): string {
  return ":" + String(minute).padStart(2, "0");
}

export function ScheduleDial({ data }: { data: ScheduleDialData }) {
  const { jobs, events, scheduleHistory, outage, referralWeb, system } = data;

  const daily = jobs.filter((j) => j.repeat === "daily");
  const hourly = jobs.filter((j) => j.repeat === "hourly");
  const legendRows = daily.length + hourly.length + events.length;
  const dialH = Math.max(CY + R + 40, LEG_Y0 + legendRows * LEG_DY);

  // Outage band scale: from the first outage day to the code fix, for
  // drawing only.
  const bandStart = dayNumber(outage.from, "start");
  const bandSpan = Math.max(1, dayNumber(outage.codeFixDeployed.date, "start") - bandStart);
  const bandX = (date: string): number =>
    round1(BAND_PAD + ((dayNumber(date, "start") - bandStart) / bandSpan) * (BAND_W - 2 * BAND_PAD));

  // Referral web: the loader already drops the held-back introduction, so
  // only the visible ones reach this component. The count still says 5.
  const intros = referralWeb.introductions;
  const webH = intros.length > 0 ? WEB_ROW0 + (intros.length - 1) * WEB_DY + 32 : 0;
  const webMidY = round1(webH / 2);

  return (
    <>
      <div className="vis-svg-wrap">
        <ReplayGroup buttonText={slotString(label("visual.replay"))}>
          <svg
            aria-hidden="true"
            className="vis-svg"
            viewBox={`0 0 ${VIEW_W} ${dialH}`}
            style={{ maxWidth: VIEW_W }}
          >
            {/* The dial: rim, 24 hour ticks, hour numbers as data. */}
            <circle cx={CX} cy={CY} r={R} fill="none" className="svg-line" />
            {Array.from({ length: 24 }, (_, h) => {
              const outer = clockPoint(h, R);
              const inner = clockPoint(h, h % 6 === 0 ? R - 10 : R - 5);
              return (
                <line
                  key={h}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  className={h % 6 === 0 ? "svg-line" : "svg-hairline"}
                />
              );
            })}
            {[0, 6, 12, 18].map((h) => {
              const p = clockPoint(h, R + 16);
              return (
                <SvgText key={h} x={p.x} y={p.y + 4} text={String(h)} anchor="middle" muted size={10} />
              );
            })}

            {/* Hourly jobs: a dashed inner ring each, marker at its minute. */}
            {hourly.map((job, i) => {
              const r = Math.max(28, 64 - i * 18);
              const p = minutePoint(job.minute ?? 0, r);
              return (
                <g key={job.id}>
                  <circle
                    cx={CX}
                    cy={CY}
                    r={r}
                    fill="none"
                    strokeDasharray="3 3"
                    className="svg-hairline"
                  />
                  <circle cx={p.x} cy={p.y} r={3.5} className="svg-accent-fill" />
                </g>
              );
            })}

            {/* Daily jobs: an accent dot on the rim at each time. During
                replay a dot appears when the hand reaches its hour. */}
            {daily.map((job) =>
              (job.times ?? []).map((t) => {
                const h = hourFractionOf(t);
                const p = clockPoint(h, R);
                return (
                  <g
                    key={`${job.id}-${t}`}
                    className="anim-step"
                    style={animVars(Math.round(h * 100) / 100, "0.25s")}
                  >
                    <circle cx={p.x} cy={p.y} r={5} className="svg-accent-fill" />
                  </g>
                );
              }),
            )}

            {/* The hand: a line from the center, rotated by CSS only while
                the replay runs. The end state points at hour zero. */}
            <g className="anim-sweep" style={{ transformOrigin: `${CX}px ${CY}px` }}>
              <line
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - (R - 12)}
                strokeWidth={2}
                className="svg-accent-stroke"
              />
            </g>
            <circle cx={CX} cy={CY} r={3} className="svg-accent-fill" />

            {/* Legend, outside the dial: every job with its working label. */}
            {daily.map((job, i) => {
              const y = LEG_Y0 + i * LEG_DY;
              return (
                <g key={job.id}>
                  <circle cx={LEG_X + 4} cy={y - 4} r={4} className="svg-accent-fill" />
                  <SvgText x={LEG_TEXT_X} y={y} text={(job.times ?? []).join(" ")} size={11} />
                  <SvgWorking x={LEG_WORK_X} y={y} text={job.workingLabel} />
                </g>
              );
            })}
            {hourly.map((job, i) => {
              const y = LEG_Y0 + (daily.length + i) * LEG_DY;
              return (
                <g key={job.id}>
                  <circle
                    cx={LEG_X + 4}
                    cy={y - 4}
                    r={5}
                    fill="none"
                    strokeDasharray="2 2"
                    className="svg-hairline"
                  />
                  <SvgText x={LEG_TEXT_X} y={y} text={minuteMark(job.minute ?? 0)} size={11} />
                  <SvgWorking x={LEG_WORK_X} y={y} text={job.workingLabel} />
                </g>
              );
            })}
            {events.map((ev, i) => {
              const y = LEG_Y0 + (daily.length + hourly.length + i) * LEG_DY;
              return (
                <g key={ev.id}>
                  <rect
                    x={LEG_X - 1}
                    y={y - 13}
                    width={10}
                    height={10}
                    fill="none"
                    className="svg-accent-stroke"
                  />
                  <SvgWorking x={LEG_TEXT_X} y={y} text={ev.workingLabel} />
                </g>
              );
            })}
          </svg>
        </ReplayGroup>

        {/* The schedule's change history, then the peak and end counts. */}
        <div className="mt-4 grid gap-1 text-sm">
          {scheduleHistory.changes.map((c, i) => (
            <p key={i} className="fig-row">
              <span className="num">{formatDate(c.date)}</span>
              <WorkingLabel text={c.change} />
              {c.jobs.map((j, k) => (
                <WorkingLabel key={k} text={j} />
              ))}
            </p>
          ))}
          <p className="fig-row mt-1">
            <SlotInline slot={label("visual.royal-coaching-colorado.jobs-peak")} />
            <FigCount fig={scheduleHistory.jobsAtPeak} />
          </p>
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.jobs-end")} />
            <FigCount fig={scheduleHistory.jobsAtEnd} />
          </p>
        </div>

        {/* The outage: the band, its counts, the found and fix dates. */}
        <div className="mt-4 grid gap-1 text-sm">
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.outage")} />
            <span className="num">{formatDate(outage.from)}</span>
            <SlotInline slot={label("common.to")} />
            <span className="num">{formatDate(outage.to)}</span>
          </p>
          <svg
            aria-hidden="true"
            className="vis-svg"
            viewBox={`0 0 ${BAND_W} 52`}
            style={{ maxWidth: BAND_W }}
          >
            <line x1={BAND_PAD} y1={28} x2={BAND_W - BAND_PAD} y2={28} className="svg-hairline" />
            <rect
              x={bandX(outage.from)}
              y={14}
              width={Math.max(2, round1(bandX(outage.to) - bandX(outage.from)))}
              height={14}
              className="svg-box"
              rx={2}
            />
            <line
              x1={bandX(outage.foundOn.date)}
              y1={8}
              x2={bandX(outage.foundOn.date)}
              y2={36}
              strokeWidth={2}
              className="svg-accent-stroke"
            />
            <line
              x1={bandX(outage.codeFixDeployed.date)}
              y1={8}
              x2={bandX(outage.codeFixDeployed.date)}
              y2={36}
              strokeWidth={2}
              className="svg-line"
            />
            <SvgText x={BAND_PAD} y={48} text={formatDate(outage.from)} muted size={10} />
            <SvgText
              x={BAND_W - BAND_PAD}
              y={48}
              text={formatDate(outage.codeFixDeployed.date)}
              anchor="end"
              muted
              size={10}
            />
          </svg>
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.runs")} />
            <FigCount fig={outage.runsThatReportedSuccessButDidNothing} />
          </p>
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.sessions-missed")} />
            <FigCount fig={outage.sessionsWithoutARecap} />
          </p>
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.found")} />
            <span className="num">{formatDate(outage.foundOn.date)}</span>
          </p>
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.fix")} />
            <span className="num">{formatDate(outage.codeFixDeployed.date)}</span>
          </p>
        </div>

        {/* The referral web: a center dot and one spoke per introduction,
            type and outcome only. No spoke links anywhere. */}
        <div className="mt-4 text-sm">
          <p className="fig-row">
            <SlotInline slot={label("visual.royal-coaching-colorado.introductions")} />
            <FigCount fig={referralWeb.count} />
          </p>
          {intros.length > 0 ? (
            <svg
              aria-hidden="true"
              className="vis-svg mt-2"
              viewBox={`0 0 ${WEB_W} ${webH}`}
              style={{ maxWidth: WEB_W }}
            >
              <circle cx={24} cy={webMidY} r={5} className="svg-accent-fill" />
              {intros.map((intro, i) => {
                const rowY = WEB_ROW0 + i * WEB_DY;
                return (
                  <g key={intro.order}>
                    <line x1={28} y1={webMidY} x2={124} y2={rowY - 4} className="svg-line" />
                    <circle cx={128} cy={rowY - 4} r={4} className="svg-box" />
                    <SvgText x={140} y={rowY} text={formatDate(intro.date)} size={10} />
                    <SvgWorking x={214} y={rowY} text={intro.introducedType} />
                    <SvgWorking x={140} y={rowY + 20} text={intro.outcome} />
                  </g>
                );
              })}
            </svg>
          ) : null}
        </div>

        {/* System counts and the suspension date. */}
        <dl className="mt-4 grid gap-1 text-sm">
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.royal-coaching-colorado.commits")} />
            </dt>
            <dd>
              <FigCount fig={system.commits} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.royal-coaching-colorado.lines")} />
            </dt>
            <dd>
              <FigCount fig={system.pythonLines} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.royal-coaching-colorado.tests")} />
            </dt>
            <dd>
              <FigCount fig={system.automatedTestFunctions} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.royal-coaching-colorado.suspended")} />
            </dt>
            <dd className="num">{formatDate(system.suspended.date)}</dd>
          </div>
        </dl>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {daily.map((job) => (
            <VisListItem key={job.id}>
              <span className="fig-row">
                <span className="num">{(job.times ?? []).join(" ")}</span>
                <WorkingLabel text={job.workingLabel} />
              </span>
            </VisListItem>
          ))}
          {hourly.map((job) => (
            <VisListItem key={job.id}>
              <span className="fig-row">
                <span className="num">{minuteMark(job.minute ?? 0)}</span>
                <WorkingLabel text={job.workingLabel} />
              </span>
            </VisListItem>
          ))}
          {events.map((ev) => (
            <VisListItem key={ev.id}>
              <WorkingLabel text={ev.workingLabel} />
            </VisListItem>
          ))}
          {scheduleHistory.changes.map((c, i) => (
            <VisListItem key={i}>
              <span className="fig-row">
                <span className="num">{formatDate(c.date)}</span>
                <WorkingLabel text={c.change} />
                {c.jobs.map((j, k) => (
                  <WorkingLabel key={k} text={j} />
                ))}
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.jobs-peak")} />
              <FigCount fig={scheduleHistory.jobsAtPeak} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.jobs-end")} />
              <FigCount fig={scheduleHistory.jobsAtEnd} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.outage")} />
              <span className="num">{formatDate(outage.from)}</span>
              <SlotInline slot={label("common.to")} />
              <span className="num">{formatDate(outage.to)}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.runs")} />
              <FigCount fig={outage.runsThatReportedSuccessButDidNothing} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.sessions-missed")} />
              <FigCount fig={outage.sessionsWithoutARecap} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.found")} />
              <span className="num">{formatDate(outage.foundOn.date)}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.fix")} />
              <span className="num">{formatDate(outage.codeFixDeployed.date)}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.introductions")} />
              <FigCount fig={referralWeb.count} />
            </span>
          </VisListItem>
          {intros.map((intro) => (
            <VisListItem key={intro.order}>
              <span className="fig-row">
                <span className="num">{formatDate(intro.date)}</span>
                <WorkingLabel text={intro.introducedType} />
                <WorkingLabel text={intro.outcome} />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.commits")} />
              <FigCount fig={system.commits} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.lines")} />
              <FigCount fig={system.pythonLines} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.tests")} />
              <FigCount fig={system.automatedTestFunctions} />
            </span>
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.royal-coaching-colorado.suspended")} />
              <span className="num">{formatDate(system.suspended.date)}</span>
            </span>
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
