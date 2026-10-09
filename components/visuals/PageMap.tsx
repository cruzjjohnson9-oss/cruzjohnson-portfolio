import type { PageMapData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { dayNumber, formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { SvgText, SvgWorking, VisList, VisListItem, WorkingLabel } from "./shared";

// famous-amos-tacos (page-map). Static, no Replay. The graphic is a small
// page wireframe: one stacked rect per planned website section from Cruz's
// own Mar 24, 2026 plan, each labeled with its workingLabel, plus a dotted
// date line for the short timeline. The Google Business Profile steps
// render as numbered rows. Every section and the profile group carry the
// planned status through the visual.famous-amos-tacos.planned slot; the
// raw status string from the file never renders. Timeline events are
// working descriptions, so they render only through WorkingLabel. No
// photos, no screenshots, and nothing bigger than a small website plus a
// profile setup (CLAUDE.md, data/visuals/README.md).

const FRAME_X = 10;
const FRAME_Y = 6;
const FRAME_W = 320;
const FRAME_PAD = 8;
const SEC_X = 18;
const SEC_W = 304;
const SEC_H = 34;
const SEC_GAP = 8;
const TL_X0 = 20;
const TL_X1 = 540;

interface TimelinePoint {
  date: string;
  event: string | null;
}

export function PageMap({ data }: { data: PageMapData }) {
  const sections = data.website.sections;
  const steps = [...data.googleBusinessProfile.steps].sort((a, b) => a.order - b.order);

  // The timeline list, in date order. The two verified website dates
  // (existedBy, walkthroughVideoFirstViewed) already sit in data.timeline
  // as dated events; if the data ever drops one, its date still shows
  // here as a bare data point with no event text.
  const extraDates = [
    data.website.existedBy.date,
    data.website.walkthroughVideoFirstViewed.date,
  ].filter((d) => !data.timeline.some((t) => t.date === d));
  const points: TimelinePoint[] = [
    ...data.timeline.map((t): TimelinePoint => ({ date: t.date, event: t.event })),
    ...extraDates.map((d) => ({ date: d, event: null })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  // Wireframe geometry.
  const frameH = FRAME_PAD * 2 + sections.length * SEC_H + Math.max(0, sections.length - 1) * SEC_GAP;
  const secY = (i: number): number => FRAME_Y + FRAME_PAD + i * (SEC_H + SEC_GAP);

  // Day positions for drawing only; no figure is derived from these.
  const dayNums = points.map((p) => dayNumber(p.date, "start"));
  const d0 = dayNums.length > 0 ? Math.min(...dayNums) : 0;
  const span = dayNums.length > 0 ? Math.max(1, Math.max(...dayNums) - d0) : 1;
  const tlX = (date: string): number =>
    TL_X0 + ((dayNumber(date, "start") - d0) / span) * (TL_X1 - TL_X0);

  const tlLineY = FRAME_Y + frameH + 40;
  const height = points.length > 0 ? tlLineY + 26 : FRAME_Y + frameH + 10;

  return (
    <>
      <div className="vis-svg-wrap">
        <p className="mb-1 text-sm">
          <SlotInline slot={label("visual.famous-amos-tacos.pages")} />
        </p>
        <svg
          aria-hidden="true"
          className="vis-svg"
          viewBox={`0 0 560 ${height}`}
          style={{ maxWidth: 560 }}
        >
          {/* The page outline. */}
          <rect
            x={FRAME_X}
            y={FRAME_Y}
            width={FRAME_W}
            height={frameH}
            fill="none"
            className="svg-line"
            rx={2}
          />
          {/* One rect per planned section, top to bottom as planned. */}
          {sections.map((s, i) => (
            <g key={s.id}>
              <rect
                x={SEC_X}
                y={secY(i)}
                width={SEC_W}
                height={SEC_H}
                className="svg-box"
                rx={2}
              />
              <SvgWorking x={SEC_X + 8} y={secY(i) + 22} text={s.workingLabel} />
            </g>
          ))}
          {/* The dated events as dots on a line; the words for each sit in
              the rows below, since every event is a working description. */}
          {points.length > 0 ? (
            <g>
              <line x1={TL_X0} y1={tlLineY} x2={TL_X1} y2={tlLineY} className="svg-hairline" />
              {points.map((p, i) => {
                const x = tlX(p.date);
                const labelX = Math.min(Math.max(x, 40), 520);
                const above = i % 2 === 1;
                return (
                  <g key={`${p.date}-${i}`}>
                    <rect
                      x={x - 2.5}
                      y={tlLineY - 2.5}
                      width={5}
                      height={5}
                      className="svg-accent-fill"
                    />
                    <SvgText
                      x={labelX}
                      y={above ? tlLineY - 12 : tlLineY + 16}
                      text={formatDate(p.date)}
                      anchor="middle"
                      muted
                      size={9}
                    />
                  </g>
                );
              })}
            </g>
          ) : null}
        </svg>

        {/* Each planned section, with the planned status from Cruz's slot;
            the raw status string from the file never renders. */}
        <ul className="mt-3 grid list-none gap-1 p-0 text-sm">
          {sections.map((s) => (
            <li key={s.id}>
              <span className="fig-row">
                <WorkingLabel text={s.workingLabel} />
                <SlotInline slot={label("visual.famous-amos-tacos.planned")} />
              </span>
            </li>
          ))}
        </ul>

        {/* The Google Business Profile steps, planned as a group. */}
        <p className="mb-1 mt-3 text-sm">
          <span className="fig-row">
            <SlotInline slot={label("visual.famous-amos-tacos.profile")} />
            <SlotInline slot={label("visual.famous-amos-tacos.planned")} />
          </span>
        </p>
        <ol className="grid list-none gap-1 p-0 text-sm">
          {steps.map((st) => (
            <li key={st.order}>
              <span className="fig-row">
                <span className="num">{st.order}</span>
                <WorkingLabel text={st.workingLabel} />
              </span>
            </li>
          ))}
        </ol>

        {/* The timeline rows: date, then the working event text. */}
        <ol className="mt-3 grid list-none gap-1 p-0 text-sm">
          {points.map((p, i) => (
            <li key={`${p.date}-${i}`}>
              <span className="fig-row">
                <span className="num">{formatDate(p.date)}</span>
                {p.event !== null ? <WorkingLabel text={p.event} /> : null}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          <VisListItem>
            <SlotInline slot={label("visual.famous-amos-tacos.pages")} />
          </VisListItem>
          {sections.map((s) => (
            <VisListItem key={s.id}>
              <span className="fig-row">
                <WorkingLabel text={s.workingLabel} />
                <SlotInline slot={label("visual.famous-amos-tacos.planned")} />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              <SlotInline slot={label("visual.famous-amos-tacos.profile")} />
              <SlotInline slot={label("visual.famous-amos-tacos.planned")} />
            </span>
          </VisListItem>
          {steps.map((st) => (
            <VisListItem key={st.order}>
              <span className="fig-row">
                <span className="num">{st.order}</span>
                <WorkingLabel text={st.workingLabel} />
              </span>
            </VisListItem>
          ))}
          {points.map((p, i) => (
            <VisListItem key={`${p.date}-${i}`}>
              <span className="fig-row">
                <span className="num">{formatDate(p.date)}</span>
                {p.event !== null ? <WorkingLabel text={p.event} /> : null}
              </span>
            </VisListItem>
          ))}
        </VisList>
      </div>
    </>
  );
}
