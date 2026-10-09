import type { CheckpointReplayData } from "@/lib/visual-types";
import { label } from "@/lib/server/content";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { DemoTag } from "@/components/Tag";
import { ReplayGroup } from "./Replay";
import { slotString } from "@/lib/slots";
import { AsFound, SvgText, SvgWorking, VisList, VisListItem, WorkingLabel, animVars } from "./shared";

// The post-call job's nine checkpoint steps in code order, the queue's
// retry behavior, and the counts at the Oct 5, 2026 deploy. The Replay is
// an invented run, demo tag on the block: attempt 1 walks the steps and is
// interrupted at the step the file names; attempt 2 skips every step whose
// checkpoint is already written (hollow) and resumes at that same step,
// not at the start. The per-step result strings are invented demo text and
// render only in the list fallback. Never the client, no quotes, nothing
// from the running system, and no money: its visibility.money is off
// (CLAUDE.md, data/visuals/README.md).

// Chain of checkpoint steps.
const ROW_H = 30;
const BOX_X = 28;
const BOX_W = 110;
const BOX_H = 22;

// Replay grid: one column per step, one row per attempt.
const CELL = 28;
const PITCH = 52;
const GRID_X = 40;
const A1_Y = 24;
const A2_Y = 64;
const GRID_H = A2_Y + CELL + 8;

export function CheckpointReplay({ data }: { data: CheckpointReplayData }) {
  const steps = [...data.pipeline.steps].sort((a, b) => a.order - b.order);
  const { queue } = data.pipeline;
  const { replay, counts } = data;

  const chainHeight = steps.length * ROW_H + 8;

  const attempts = [...replay.attempts].sort((a, b) => a.attempt - b.attempt);
  const attempt1 = attempts.find((a) => a.attempt === 1);
  const attempt2 = attempts.find((a) => a.attempt === 2);
  const a1Steps = attempt1 ? [...attempt1.steps].sort((a, b) => a.order - b.order) : [];
  const a2Steps = attempt2 ? [...attempt2.steps].sort((a, b) => a.order - b.order) : [];
  const failStep = steps.find((s) => s.order === replay.failsAtStep);
  const resumeStep = steps.find((s) => s.order === replay.resumesAtStep);

  // Animation order: attempt 1's steps light first, then the stop line,
  // then attempt 2's steps; the resume line appears with the resume cell.
  const stopsIndex = a1Steps.length;
  const base2 = a1Steps.length + 1;
  const resumeIdxInA2 = a2Steps.findIndex((s) => s.order === replay.resumesAtStep);
  const resumesIndex = base2 + Math.max(resumeIdxInA2, 0);

  const colOf = new Map(steps.map((s, i) => [s.order, i] as const));
  const cellX = (order: number): number => GRID_X + (colOf.get(order) ?? 0) * PITCH;

  return (
    <>
      <div className="vis-svg-wrap">
        {/* The nine checkpoint steps in code order, as a vertical chain. */}
        <svg
          aria-hidden="true"
          className="vis-svg"
          viewBox={`0 0 560 ${chainHeight}`}
          style={{ maxWidth: 560 }}
        >
          {steps.map((s, i) => {
            const y = 6 + i * ROW_H;
            return (
              <g key={s.order}>
                <SvgText x={10} y={y + 15} text={String(s.order)} muted size={11} />
                <rect x={BOX_X} y={y} width={BOX_W} height={BOX_H} className="svg-box" rx={2} />
                <text
                  x={BOX_X + 8}
                  y={y + 15}
                  fontSize={11}
                  className="svg-working-text"
                  style={{ fontFamily: "var(--font-mono), monospace" }}
                >
                  {s.checkpoint}
                </text>
                <SvgWorking x={BOX_X + BOX_W + 14} y={y + 15} text={s.workingLabel} />
                {i < steps.length - 1 ? (
                  <line
                    x1={BOX_X + BOX_W / 2}
                    y1={y + BOX_H}
                    x2={BOX_X + BOX_W / 2}
                    y2={y + ROW_H}
                    className="svg-line"
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        {/* The invented replay: a job dies at one step and resumes at that
            same step. Demo tag on the whole block, not per row. */}
        {attempts.length > 0 ? (
          <div className="mt-4">
            <ReplayGroup buttonText={slotString(label("visual.replay"))}>
              <p className="mb-1">
                <DemoTag />
              </p>
              <svg
                aria-hidden="true"
                className="vis-svg"
                viewBox={`0 0 560 ${GRID_H}`}
                style={{ maxWidth: 560 }}
              >
                {/* Static grid: step numbers and an empty cell per step and
                    attempt, so the end state keeps the untouched cells. */}
                {steps.map((s) => {
                  const x = cellX(s.order);
                  return (
                    <g key={s.order}>
                      <SvgText
                        x={x + CELL / 2}
                        y={14}
                        text={String(s.order)}
                        anchor="middle"
                        muted
                        size={10}
                      />
                      {attempt1 ? (
                        <rect
                          x={x}
                          y={A1_Y}
                          width={CELL}
                          height={CELL}
                          fill="none"
                          className="svg-hairline"
                          rx={2}
                        />
                      ) : null}
                      {attempt2 ? (
                        <rect
                          x={x}
                          y={A2_Y}
                          width={CELL}
                          height={CELL}
                          fill="none"
                          className="svg-hairline"
                          rx={2}
                        />
                      ) : null}
                    </g>
                  );
                })}
                {attempt1 ? (
                  <SvgText
                    x={18}
                    y={A1_Y + 18}
                    text={String(attempt1.attempt)}
                    anchor="middle"
                    muted
                    size={11}
                  />
                ) : null}
                {attempt2 ? (
                  <SvgText
                    x={18}
                    y={A2_Y + 18}
                    text={String(attempt2.attempt)}
                    anchor="middle"
                    muted
                    size={11}
                  />
                ) : null}

                {/* Attempt 1: done cells fill, the interrupted cell is
                    crossed out. */}
                {a1Steps.map((s, i) => {
                  const x = cellX(s.order);
                  const interrupted = s.order === replay.failsAtStep;
                  return (
                    <g key={s.order} className="anim-step" style={animVars(i, "0.25s")}>
                      {interrupted ? (
                        <g>
                          <rect
                            x={x}
                            y={A1_Y}
                            width={CELL}
                            height={CELL}
                            fill="none"
                            className="svg-accent-stroke"
                            rx={2}
                          />
                          <line
                            x1={x + 7}
                            y1={A1_Y + 7}
                            x2={x + CELL - 7}
                            y2={A1_Y + CELL - 7}
                            className="svg-accent-stroke"
                          />
                          <line
                            x1={x + CELL - 7}
                            y1={A1_Y + 7}
                            x2={x + 7}
                            y2={A1_Y + CELL - 7}
                            className="svg-accent-stroke"
                          />
                        </g>
                      ) : (
                        <rect
                          x={x}
                          y={A1_Y}
                          width={CELL}
                          height={CELL}
                          className="svg-accent-fill"
                          rx={2}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Attempt 2: steps with a checkpoint already written stay
                    hollow; from the resume step onward the cells fill. The
                    resume cell gets a ring. */}
                {a2Steps.map((s, i) => {
                  const x = cellX(s.order);
                  const skipped = s.order < replay.failsAtStep;
                  const resumes = s.order === replay.resumesAtStep;
                  return (
                    <g key={s.order} className="anim-step" style={animVars(base2 + i, "0.25s")}>
                      {skipped ? (
                        <rect
                          x={x}
                          y={A2_Y}
                          width={CELL}
                          height={CELL}
                          fill="none"
                          className="svg-line"
                          rx={2}
                        />
                      ) : (
                        <rect
                          x={x}
                          y={A2_Y}
                          width={CELL}
                          height={CELL}
                          className="svg-accent-fill"
                          rx={2}
                        />
                      )}
                      {resumes ? (
                        <rect
                          x={x - 3}
                          y={A2_Y - 3}
                          width={CELL + 6}
                          height={CELL + 6}
                          fill="none"
                          className="svg-accent-stroke"
                          rx={2}
                        />
                      ) : null}
                    </g>
                  );
                })}
              </svg>
              <div className="mt-2 grid gap-1 text-sm">
                {attempt1 && failStep ? (
                  <p className="fig-row anim-step" style={animVars(stopsIndex, "0.25s")}>
                    <SlotInline slot={label("visual.executive-coach-back-office.stops")} />
                    <AsFound text={failStep.checkpoint} mono />
                  </p>
                ) : null}
                {attempt2 && resumeStep ? (
                  <p className="fig-row anim-step" style={animVars(resumesIndex, "0.25s")}>
                    <SlotInline slot={label("visual.executive-coach-back-office.resumes")} />
                    <AsFound text={resumeStep.checkpoint} mono />
                  </p>
                ) : null}
              </div>
            </ReplayGroup>
          </div>
        ) : null}

        {/* Queue behavior: working descriptions, with the two bare data
            numbers beside the rows they belong to. */}
        <div className="mt-4 grid gap-1 text-sm">
          <p className="fig-row">
            <WorkingLabel text={queue.claim} />
            <span className="num">{queue.pollSeconds}</span>
          </p>
          <p className="fig-row">
            <WorkingLabel text={queue.duplicateGuard} />
          </p>
          <p className="fig-row">
            <WorkingLabel text={queue.rescue} />
          </p>
          <p className="fig-row">
            <WorkingLabel text={queue.onError} />
            <span className="num">{queue.giveUpAfterAttempts}</span>
          </p>
        </div>

        {/* The counts at the Oct 5, 2026 deploy, each with tag and date. */}
        <dl className="mt-4 grid gap-1 text-sm">
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.executive-coach-back-office.tests-passed")} />
            </dt>
            <dd>
              <FigCount fig={counts.testsPassedAtDeploy} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.executive-coach-back-office.test-functions")} />
            </dt>
            <dd>
              <FigCount fig={counts.testFunctions} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.executive-coach-back-office.lines")} />
            </dt>
            <dd>
              <FigCount fig={counts.pythonLines} />
            </dd>
          </div>
          <div className="fig-row">
            <dt>
              <SlotInline slot={label("visual.executive-coach-back-office.commits")} />
            </dt>
            <dd>
              <FigCount fig={counts.commits} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {steps.map((s) => (
            <VisListItem key={s.order}>
              <span className="fig-row">
                <span className="num">{s.order}</span>
                <AsFound text={s.checkpoint} mono />
                <WorkingLabel text={s.workingLabel} />
              </span>
            </VisListItem>
          ))}
          {attempts.length > 0 ? (
            <VisListItem>
              <p className="mb-1">
                <DemoTag />
              </p>
              {attempts.map((a) => (
                <div key={a.attempt} className="mb-1">
                  <p>
                    <span className="num">{a.attempt}</span>
                  </p>
                  <VisList>
                    {[...a.steps]
                      .sort((x, y) => x.order - y.order)
                      .map((s) => (
                        <VisListItem key={s.order}>
                          <span className="fig-row">
                            <span className="num">{s.order}</span>
                            <AsFound text={s.checkpoint} mono />
                            <span className="font-mono text-[0.8125em]">{s.result}</span>
                          </span>
                        </VisListItem>
                      ))}
                  </VisList>
                </div>
              ))}
              {attempt1 && failStep ? (
                <p className="fig-row">
                  <SlotInline slot={label("visual.executive-coach-back-office.stops")} />
                  <AsFound text={failStep.checkpoint} mono />
                </p>
              ) : null}
              {attempt2 && resumeStep ? (
                <p className="fig-row">
                  <SlotInline slot={label("visual.executive-coach-back-office.resumes")} />
                  <AsFound text={resumeStep.checkpoint} mono />
                </p>
              ) : null}
            </VisListItem>
          ) : null}
          <VisListItem>
            <span className="fig-row">
              <WorkingLabel text={queue.claim} />
              <span className="num">{queue.pollSeconds}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <WorkingLabel text={queue.duplicateGuard} />
          </VisListItem>
          <VisListItem>
            <WorkingLabel text={queue.rescue} />
          </VisListItem>
          <VisListItem>
            <span className="fig-row">
              <WorkingLabel text={queue.onError} />
              <span className="num">{queue.giveUpAfterAttempts}</span>
            </span>
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.executive-coach-back-office.tests-passed")} />{" "}
            <FigCount fig={counts.testsPassedAtDeploy} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.executive-coach-back-office.test-functions")} />{" "}
            <FigCount fig={counts.testFunctions} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.executive-coach-back-office.lines")} /> <FigCount fig={counts.pythonLines} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.executive-coach-back-office.commits")} /> <FigCount fig={counts.commits} />
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
