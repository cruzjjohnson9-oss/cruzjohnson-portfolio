import type { PrivacyPipelineData } from "@/lib/visual-types";
import type { Slot } from "@/lib/types";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotInline } from "@/components/SlotText";
import { FigCount } from "@/components/Fig";
import { DemoTag } from "@/components/Tag";
import { ReplayGroup } from "./Replay";
import {
  AsFound,
  SvgText,
  SvgWorking,
  VisList,
  VisListItem,
  WorkingLabel,
  animVars,
  monoWidth,
} from "./shared";

// drawing-from-the-well: a free pilot that never ran on a real session.
// The pipeline's seven steps with their saved status values, the status
// chain as found in the code, the gate inset (the audit gate box gets the
// accent stroke; the ai-scrub box is dashed because off-roster names can
// reach that model), the honest residual-risk count, the three red-team
// cases on an invented roster (demo tag beside every invented part), and
// the system counts. Replay: the case rows appear in sequence; the last
// case stops at the audit gate and its marker lights on the gate box.

/** Invented demo content, rendered as given; a DemoTag always sits beside it. */
function Demo({ text }: { text: string }) {
  return <span className="font-mono text-[0.8125em]">{text}</span>;
}

/** A label slot inside the SVG: Cruz's text as plain text, or the slot
 * marker styled like a working label while the slot is empty. */
function SvgSlot({ x, y, slot }: { x: number; y: number; slot: Slot }) {
  if (slot.text !== null) return <SvgText x={x} y={y} text={slot.text} size={12} />;
  const marker = slotString(slot);
  if (marker === undefined) return null;
  return <SvgWorking x={x} y={y} text={marker} />;
}

const STEP_H = 44;
const GATE_H = 36;

export function PrivacyPipeline({ data }: { data: PrivacyPipelineData }) {
  const { statusChain, gate, redTeamCases, counts } = data;
  const steps = [...data.steps].sort((a, b) => a.order - b.order);
  const gateBoxes = gate.order;
  const cases = redTeamCases.cases;

  const stepBase = (i: number) => 26 + i * STEP_H;
  const chainY = stepBase(steps.length - 1) + 50;
  const gateHeadY = chainY + 36;
  const gateBase = (j: number) => gateHeadY + 32 + j * GATE_H;
  const lanesTop = gateBase(0) - 26;
  const lanesBottom = gateBase(gateBoxes.length - 1) + 16;
  const height = lanesBottom + 12;

  const boxW = (text: string) => monoWidth(text) + 16;

  // The brief: the last case stops at the audit gate; the earlier cases
  // pass the gate clean (their caughtBy text says so).
  const auditIndex = gateBoxes.findIndex((b) => b.id === "audit-gate");
  const auditBox = auditIndex === -1 ? undefined : gateBoxes[auditIndex];

  const chainTokens = statusChain.reduce<{ token: string; x: number }[]>((acc, token) => {
    const prev = acc[acc.length - 1];
    const x = prev === undefined ? 10 : prev.x + monoWidth(prev.token, 10) + 4;
    return [...acc, { token, x }];
  }, []);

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
            {/* Part 1: the pipeline steps, each with its saved status. */}
            {steps.map((p, i) => (
              <g key={p.order}>
                <SvgText x={10} y={stepBase(i)} text={String(p.order)} muted size={11} />
                <SvgWorking x={30} y={stepBase(i)} text={p.workingLabel} />
                {p.status !== null ? (
                  <text
                    x={30}
                    y={stepBase(i) + 15}
                    fontSize={10}
                    className="svg-muted"
                    style={{ fontFamily: "var(--font-mono), monospace" }}
                  >
                    {p.status}
                  </text>
                ) : null}
                {i < steps.length - 1 ? (
                  <line
                    x1={13}
                    y1={stepBase(i) + 8}
                    x2={13}
                    y2={stepBase(i) + 32}
                    className="svg-hairline"
                  />
                ) : null}
              </g>
            ))}

            {/* The status chain as found in the code. */}
            {chainTokens.map((t) => (
              <text
                key={t.token}
                x={t.x}
                y={chainY}
                fontSize={10}
                className="svg-muted"
                style={{ fontFamily: "var(--font-mono), monospace" }}
              >
                {t.token}
              </text>
            ))}

            {/* Part 2: the gate inset under its label. */}
            <SvgSlot x={10} y={gateHeadY} slot={label("visual.drawing-from-the-well.gate")} />
            {gateBoxes.map((box, j) => {
              const base = gateBase(j);
              const w = boxW(box.workingLabel);
              return (
                <g key={box.id}>
                  {box.id === "audit-gate" ? (
                    <rect
                      x={28}
                      y={base - 20}
                      width={w}
                      height={28}
                      rx={2}
                      className="svg-accent-stroke"
                      strokeWidth={1.5}
                      style={{ fill: "var(--color-wash)" }}
                    />
                  ) : (
                    <rect
                      x={28}
                      y={base - 20}
                      width={w}
                      height={28}
                      rx={2}
                      className="svg-box"
                      strokeDasharray={box.id === "ai-scrub" ? "4 3" : undefined}
                    />
                  )}
                  <SvgWorking x={36} y={base} text={box.workingLabel} />
                  {j < gateBoxes.length - 1 ? (
                    <line x1={40} y1={base + 8} x2={40} y2={base + 16} className="svg-line" />
                  ) : null}
                </g>
              );
            })}

            {/* The three case lanes beside the gate column: the first two
                run past every box; the last stops at the audit gate. */}
            {cases.map((c, k) => {
              const laneX = 420 + k * 40;
              const stopsAt = k === cases.length - 1 ? auditBox : undefined;
              const yEnd = stopsAt !== undefined ? gateBase(auditIndex) - 6 : lanesBottom;
              return (
                <g key={c.id} className="anim-step" style={animVars(k, "0.6s")}>
                  <SvgText
                    x={laneX}
                    y={lanesTop - 8}
                    text={String(k + 1)}
                    anchor="middle"
                    muted
                    size={9}
                  />
                  <line
                    x1={laneX}
                    y1={lanesTop}
                    x2={laneX}
                    y2={yEnd}
                    className={stopsAt !== undefined ? "svg-accent-stroke" : "svg-line"}
                  />
                  {stopsAt !== undefined ? (
                    <line
                      x1={28 + boxW(stopsAt.workingLabel) + 7}
                      y1={yEnd}
                      x2={laneX}
                      y2={yEnd}
                      className="svg-accent-stroke"
                    />
                  ) : null}
                </g>
              );
            })}

            {/* The stop marker lights on the audit gate box, last. */}
            {auditBox !== undefined ? (
              <rect
                x={28 + boxW(auditBox.workingLabel) - 5}
                y={gateBase(auditIndex) - 11}
                width={10}
                height={10}
                rx={2}
                className="svg-accent-fill anim-step"
                style={animVars(cases.length, "0.6s")}
              />
            ) : null}
          </svg>

          {/* The gate's honest limit that has a figure. */}
          <dl className="mt-3 grid gap-1 text-sm">
            <div className="fig-row">
              <dt>
                <SlotInline slot={label("visual.drawing-from-the-well.residual-risks")} />
              </dt>
              <dd>
                <FigCount fig={gate.honestLimits.documentedResidualRisks} />
              </dd>
            </div>
          </dl>

          {/* Part 3: the red-team cases under their label. Every invented
              part sits beside the demo tag. */}
          <p className="mt-4 text-sm">
            <SlotInline slot={label("visual.drawing-from-the-well.cases")} />
          </p>
          {cases.map((c, k) => (
            <div key={c.id} className="anim-step mt-2 text-sm" style={animVars(k, "0.6s")}>
              <p className="fig-row">
                <span className="num">{k + 1}</span>
                <Demo text={c.inputShown} />
                <DemoTag />
              </p>
              <p className="fig-row">
                <Demo text={c.expected} />
                <DemoTag />
              </p>
              <p className="fig-row">
                <WorkingLabel text={c.caughtBy} />
                <AsFound text={c.realTest} mono />
              </p>
            </div>
          ))}

          {/* Part 4: the counts, each with its tag and as-of date. */}
          <dl className="mt-3 grid gap-1 text-sm">
            <div className="fig-row">
              <dt>
                <SlotInline slot={label("visual.drawing-from-the-well.tests")} />
              </dt>
              <dd>
                <FigCount fig={counts.testFunctions} />
              </dd>
            </div>
            <div className="fig-row">
              <dt>
                <SlotInline slot={label("visual.drawing-from-the-well.test-files")} />
              </dt>
              <dd>
                <FigCount fig={counts.testFiles} />
              </dd>
            </div>
            <div className="fig-row">
              <dt>
                <SlotInline slot={label("visual.drawing-from-the-well.commits")} />
              </dt>
              <dd>
                <FigCount fig={counts.commits} />
              </dd>
            </div>
            <div className="fig-row">
              <dt>
                <SlotInline slot={label("visual.drawing-from-the-well.sessions-run")} />
              </dt>
              <dd>
                <FigCount fig={counts.realSessionsRun} />
              </dd>
            </div>
          </dl>
        </ReplayGroup>
      </div>

      <div className="vis-list-wrap">
        <VisList>
          {steps.map((p) => (
            <VisListItem key={p.order}>
              <span className="fig-row">
                <span className="num">{p.order}</span>
                <WorkingLabel text={p.workingLabel} />
                {p.status !== null ? <AsFound text={p.status} mono /> : null}
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <span className="fig-row">
              {statusChain.map((t) => (
                <AsFound key={t} text={t} mono />
              ))}
            </span>
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.gate")} />
          </VisListItem>
          {gateBoxes.map((box) => (
            <VisListItem key={box.id}>
              <WorkingLabel text={box.workingLabel} />
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.residual-risks")} />{" "}
            <FigCount fig={gate.honestLimits.documentedResidualRisks} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.cases")} />
          </VisListItem>
          {cases.map((c, k) => (
            <VisListItem key={c.id}>
              <span className="fig-row">
                <span className="num">{k + 1}</span>
                <Demo text={c.inputShown} />
                <DemoTag />
              </span>{" "}
              <span className="fig-row">
                <Demo text={c.expected} />
                <DemoTag />
              </span>{" "}
              <span className="fig-row">
                <WorkingLabel text={c.caughtBy} />
                <AsFound text={c.realTest} mono />
              </span>
            </VisListItem>
          ))}
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.tests")} />{" "}
            <FigCount fig={counts.testFunctions} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.test-files")} />{" "}
            <FigCount fig={counts.testFiles} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.commits")} />{" "}
            <FigCount fig={counts.commits} />
          </VisListItem>
          <VisListItem>
            <SlotInline slot={label("visual.drawing-from-the-well.sessions-run")} />{" "}
            <FigCount fig={counts.realSessionsRun} />
          </VisListItem>
        </VisList>
      </div>
    </>
  );
}
