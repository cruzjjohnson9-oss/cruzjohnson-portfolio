import Link from "next/link";
import { getFacts } from "@/lib/server/facts";
import { homeSlot, label, nodeSlot } from "@/lib/server/content";
import { formatDate, yearOf } from "@/lib/dates";
import type { PortfolioNode } from "@/lib/types";
import { SlotInline, slotRenders } from "./SlotText";
import { Lock } from "./Lock";
import { FigCount } from "./Fig";

// The plain list of all 16 nodes, newest first, under year headings. It
// is always in the HTML: the mobile view, the no-JavaScript view and the
// text path beside the timeline on desktop. A tick's row carries its
// anchor id; /#<slug> highlights it (CSS :target).

function NumberCell({ node }: { node: PortfolioNode }) {
  if (!node.oneNumber) return null;
  const words =
    node.tier === "tick"
      ? homeSlot(`Milestone: ${node.slug}`)
      : nodeSlot(node.slug, "Words next to the number");
  return (
    <p className="fig-row text-sm">
      <FigCount fig={node.oneNumber} />
      {slotRenders(words) ? (
        <span className="text-muted">
          <SlotInline slot={words} />
        </span>
      ) : null}
    </p>
  );
}

function Row({ node }: { node: PortfolioNode }) {
  const tickLine = node.tier === "tick" ? homeSlot(`Milestone: ${node.slug}`) : null;
  return (
    <li id={node.slug} className="node-row">
      <span className="node-row-date">{formatDate(node.start)}</span>
      <div>
        <p className="flex items-baseline gap-2">
          {node.anonymous ? <Lock /> : null}
          {node.hasPage ? (
            <Link
              id={`list-link-${node.slug}`}
              href={`/work/${node.slug}`}
              prefetch={false}
              className="underline font-semibold"
            >
              {node.displayName}
            </Link>
          ) : (
            <span className="font-semibold">{node.displayName}</span>
          )}
          <span className="text-sm text-muted">
            <SlotInline slot={label(`lane.${node.lane}`)} />
          </span>
        </p>
        <NumberCell node={node} />
        {tickLine && node.oneNumber === null && slotRenders(tickLine) ? (
          <p className="text-sm text-muted">
            <SlotInline slot={tickLine} />
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function NodeList() {
  const facts = getFacts();
  const newestFirst = [...facts.nodes].reverse();
  const years = Array.from(new Set(newestFirst.map((n) => yearOf(n.start))));

  return (
    <section data-testid="node-list" className="mt-8">
      <h2 className="text-base font-semibold mb-2">
        <SlotInline slot={label("home.list.heading")} />
      </h2>
      {years.map((year) => (
        <div key={year}>
          <h3 className="num text-sm text-muted mt-6 mb-1">{String(year)}</h3>
          <ol className="node-list">
            {newestFirst
              .filter((n) => yearOf(n.start) === year)
              .map((n) => (
                <Row key={n.slug} node={n} />
              ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
