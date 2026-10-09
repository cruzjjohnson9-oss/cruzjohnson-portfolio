import type { SessionOutlineData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { formatDate } from "@/lib/dates";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { TagChip } from "@/components/Tag";
import { AsFound, SvgText, SvgWorking, VisList, VisListItem, WorkingLabel } from "./shared";

// One outline card for both sessions (session-icf-colorado and
// session-goal-imagery). Static, no Replay. The card shows the session
// title as found, the date and times as data, the minutes figure with its
// tag, the numbered outline with each item's working label, the systems
// sub-lists (a system marked newSinceJuly gets an accent marker, with no
// words), and, where the file has them, the playbook page count, the one
// allowed outcome figure and the on-the-day events. The label keys are
// keyed by which fields exist, so one component serves both files.
// Never any count of people, in any form: no such data exists here and
// none is invented. The outcome figure never links to another node.

const ROW_H = 26;

type OutlineRow =
  | { kind: "item"; order: number; text: string }
  | { kind: "system"; text: string; accent: boolean };

export function SessionOutline({ data, slug }: { data: SessionOutlineData; slug: string }) {
  const rows: OutlineRow[] = [];
  for (const item of data.outline) {
    rows.push({ kind: "item", order: item.order, text: item.workingLabel });
    for (const system of item.systems ?? []) {
      rows.push({
        kind: "system",
        text: system.workingLabel,
        accent: system.newSinceJuly === true,
      });
    }
  }
  const svgHeight = rows.length * ROW_H + 12;

  const hasMinutesRow =
    data.time.minutes !== undefined || data.time.plannedMinutes !== undefined;
  const hasAfterRows = data.playbookAfter !== undefined || data.outcome !== undefined;

  return (
    <>
      <div className="vis-svg-wrap" data-slug={slug}>
        <p className="text-lg font-semibold">
          <AsFound text={data.sessionTitleAsFound} />
        </p>
        <p className="fig-row mt-1 text-sm">
          <span className="num">{formatDate(data.date)}</span>
          <span className="num">{data.time.start}</span>
          {data.time.end !== undefined ? (
            <>
              <SlotInline slot={label("common.to")} />
              <span className="num">{data.time.end}</span>
            </>
          ) : null}
        </p>
        {hasMinutesRow ? (
          <dl className="mt-2 grid gap-1 text-sm">
            {data.time.minutes !== undefined ? (
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.session-icf-colorado.minutes")} />
                </dt>
                <dd>
                  <FigCount fig={data.time.minutes} />
                </dd>
              </div>
            ) : null}
            {data.time.plannedMinutes !== undefined ? (
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.session-goal-imagery.planned-minutes")} />
                </dt>
                <dd>
                  <FigCount fig={data.time.plannedMinutes} />
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        <svg
          aria-hidden="true"
          className="vis-svg mt-3"
          viewBox={`0 0 560 ${svgHeight}`}
          style={{ maxWidth: 560 }}
        >
          <line x1={24} y1={6} x2={24} y2={svgHeight - 6} className="svg-hairline" />
          {rows.map((row, i) => {
            const top = 6 + i * ROW_H;
            const baseline = top + 17;
            const mid = top + 13;
            if (row.kind === "item") {
              return (
                <g key={i}>
                  <SvgText x={8} y={baseline} text={String(row.order)} muted size={11} />
                  <line x1={24} y1={mid} x2={31} y2={mid} className="svg-line" />
                  <SvgWorking x={34} y={baseline} text={row.text} />
                </g>
              );
            }
            return (
              <g key={i}>
                <line x1={24} y1={mid} x2={56} y2={mid} className="svg-hairline" />
                {row.accent ? (
                  <rect
                    x={44}
                    y={mid - 3.5}
                    width={7}
                    height={7}
                    rx={2}
                    className="svg-accent-fill"
                  />
                ) : null}
                <SvgWorking x={60} y={baseline} text={row.text} />
              </g>
            );
          })}
        </svg>

        {hasAfterRows ? (
          <dl className="mt-3 grid gap-1 text-sm">
            {data.playbookAfter !== undefined ? (
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.session-icf-colorado.playbook-pages")} />
                </dt>
                <dd className="fig-row">
                  <FigCount fig={data.playbookAfter.pages} />
                  <span className="num">{formatDate(data.playbookAfter.date)}</span>
                </dd>
              </div>
            ) : null}
            {data.outcome !== undefined ? (
              <div className="fig-row">
                <dt>
                  <SlotInline slot={label("visual.session-icf-colorado.outcome")} />
                </dt>
                <dd>
                  <FigCount fig={data.outcome.payingClientsFromSession} />
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {data.onTheDay !== undefined
          ? data.onTheDay.map((entry, i) => (
              <p key={i} className="mt-2 text-sm">
                <WorkingLabel text={entry.event} />
              </p>
            ))
          : null}
      </div>

      <div className="vis-list-wrap">
        <VisList>
          <VisListItem>
            <AsFound text={data.sessionTitleAsFound} />
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <span className="num">{formatDate(data.date)}</span>
              <span className="num">{data.time.start}</span>
              {data.time.end !== undefined ? (
                <>
                  <SlotInline slot={label("common.to")} />
                  <span className="num">{data.time.end}</span>
                </>
              ) : null}
            </span>
          </VisListItem>
          {data.time.minutes !== undefined ? (
            <VisListItem>
              <span className="fig-row">
                <SlotInline slot={label("visual.session-icf-colorado.minutes")} />
                <FigCount fig={data.time.minutes} />
              </span>
            </VisListItem>
          ) : null}
          {data.time.plannedMinutes !== undefined ? (
            <VisListItem>
              <span className="fig-row">
                <SlotInline slot={label("visual.session-goal-imagery.planned-minutes")} />
                <FigCount fig={data.time.plannedMinutes} />
              </span>
            </VisListItem>
          ) : null}
          {data.outline.map((item) => (
            <VisListItem key={item.order}>
              <span className="fig-row">
                <span className="num">{item.order}</span>
                <WorkingLabel text={item.workingLabel} />
              </span>
              {item.systems !== undefined ? (
                <ul className="mt-1 grid gap-1 pl-5">
                  {item.systems.map((system) => (
                    <li key={system.id} className="fig-row">
                      {system.newSinceJuly === true ? (
                        <span aria-hidden="true" className="inline-block h-2 w-2 bg-accent" />
                      ) : null}
                      <WorkingLabel text={system.workingLabel} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </VisListItem>
          ))}
          {data.playbookAfter !== undefined ? (
            <VisListItem>
              <span className="fig-row">
                <SlotInline slot={label("visual.session-icf-colorado.playbook-pages")} />
                <FigCount fig={data.playbookAfter.pages} />
                <span className="num">{formatDate(data.playbookAfter.date)}</span>
              </span>
            </VisListItem>
          ) : null}
          {data.outcome !== undefined ? (
            <VisListItem>
              <span className="fig-row">
                <SlotInline slot={label("visual.session-icf-colorado.outcome")} />
                <FigCount fig={data.outcome.payingClientsFromSession} />
              </span>
            </VisListItem>
          ) : null}
          {data.onTheDay !== undefined
            ? data.onTheDay.map((entry, i) => (
                <VisListItem key={i}>
                  <span className="fig-row">
                    <WorkingLabel text={entry.event} />
                    <TagChip tag={entry.tag} />
                  </span>
                </VisListItem>
              ))
            : null}
        </VisList>
      </div>
    </>
  );
}
