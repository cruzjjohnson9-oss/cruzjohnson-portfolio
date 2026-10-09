import { getNode } from "@/lib/server/facts";
import { getVisual } from "@/lib/server/visuals";
import { label } from "@/lib/server/content";
import type { Fig } from "@/lib/types";
import { SlotInline } from "./SlotText";
import { Lock } from "./Lock";
import { FigCount } from "./Fig";

// The small chart of automated tests per build (docs/BUILD-SPEC.md
// section 8): test functions on royal-coaching-colorado (0) and
// drawing-from-the-well, test functions plus tests passed at the Oct 5
// 2026 deploy on executive-coach-back-office. Each figure keeps its tag
// and as-of date. The chart stays out if any figure is missing.

interface Entry {
  slug: string;
  functions: Fig;
  passed?: Fig;
}

function collect(): Entry[] | null {
  const rcc = getVisual("royal-coaching-colorado");
  const dftw = getVisual("drawing-from-the-well");
  const ecbo = getVisual("executive-coach-back-office");
  if (!rcc || rcc.kind !== "schedule-dial") return null;
  if (!dftw || dftw.kind !== "privacy-pipeline") return null;
  if (!ecbo || ecbo.kind !== "checkpoint-replay") return null;
  return [
    { slug: "royal-coaching-colorado", functions: rcc.data.system.automatedTestFunctions },
    { slug: "drawing-from-the-well", functions: dftw.data.counts.testFunctions },
    {
      slug: "executive-coach-back-office",
      functions: ecbo.data.counts.testFunctions,
      passed: ecbo.data.counts.testsPassedAtDeploy,
    },
  ];
}

export function TestsChart() {
  const entries = collect();
  if (!entries) return null;
  const max = Math.max(...entries.flatMap((e) => [e.functions.value, e.passed?.value ?? 0]));

  return (
    <section className="mt-8" data-testid="tests-chart">
      <h2 className="text-base font-semibold mb-2">
        <SlotInline slot={label("chart.tests.heading")} />
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {entries.map((entry) => {
          const node = getNode(entry.slug);
          const h = (v: number) => Math.round((v / max) * 72);
          return (
            <div key={entry.slug} className="border border-line rounded-sm p-3">
              <svg aria-hidden="true" viewBox="0 0 120 80" className="block h-20">
                <line x1="0" y1="79" x2="120" y2="79" className="svg-hairline" />
                <rect
                  x="18"
                  y={79 - Math.max(h(entry.functions.value), 1)}
                  width="30"
                  height={Math.max(h(entry.functions.value), 1)}
                  className="svg-accent-fill"
                />
                {entry.passed ? (
                  <rect
                    x="66"
                    y={79 - Math.max(h(entry.passed.value), 1)}
                    width="30"
                    height={Math.max(h(entry.passed.value), 1)}
                    className="svg-box"
                  />
                ) : null}
              </svg>
              <p className="flex items-baseline gap-2 text-sm font-semibold">
                {node.anonymous ? <Lock /> : null}
                <span>{node.displayName}</span>
              </p>
              <p className="fig-row text-sm">
                <SlotInline slot={label("chart.tests.functions")} />
                <FigCount fig={entry.functions} />
              </p>
              {entry.passed ? (
                <p className="fig-row text-sm">
                  <SlotInline slot={label("chart.tests.passed")} />
                  <FigCount fig={entry.passed} />
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
