import Link from "next/link";
import type { ReactNode } from "react";
import { getNode, nodesWithPages } from "@/lib/server/facts";
import { label, nodeSlot } from "@/lib/server/content";
import { SlotBlock, SlotInline, slotRenders } from "./SlotText";
import { Lock } from "./Lock";
import { DateRange } from "./Dates";
import { FigCount } from "./Fig";
import { DealBlock } from "./DealBlock";
import { VisualSection } from "./visuals/VisualSection";

// One node's content, in the field order of docs/BUILD-SPEC.md section 9.
// Three variants: the full /work/<slug> page, the side panel (soft
// navigation), and the flagship panel open on arrival on the home page.
// Field 9 (their words) is not rendered in M1: quotes come only from
// Cruz. Field 10 (proof) is not rendered in M1: the data gives no display
// field for records yet (both in HANDOFF.md).

export type ArticleVariant = "page" | "panel" | "flagship";

const FOUR_PARTS = [
  { slotKey: "What I built", labelKey: "panel.section.built" },
  { slotKey: "Challenges", labelKey: "panel.section.challenges" },
  { slotKey: "What I learned", labelKey: "panel.section.learned" },
  { slotKey: "Results", labelKey: "panel.section.results" },
] as const;

export function neighborSlugs(slug: string): { prev: string | null; next: string | null } {
  const pages = nodesWithPages();
  const i = pages.findIndex((n) => n.slug === slug);
  return {
    prev: i > 0 ? (pages[i - 1]?.slug ?? null) : null,
    next: i >= 0 && i < pages.length - 1 ? (pages[i + 1]?.slug ?? null) : null,
  };
}

function NeighborLink({
  slug,
  variant,
  labelKey,
}: {
  slug: string;
  variant: ArticleVariant;
  labelKey: string;
}) {
  const inner = <SlotInline slot={label(labelKey)} />;
  if (variant === "page") {
    // Plain anchors on the full page, so it never opens a panel on top
    // of itself (docs/BUILD-SPEC.md section 19).
    return (
      <a href={`/work/${slug}`} className="underline">
        {inner}
      </a>
    );
  }
  return (
    <Link
      href={`/work/${slug}`}
      replace={variant === "panel"}
      prefetch={false}
      className="underline"
    >
      {inner}
    </Link>
  );
}

function PrevNextRow({ slug, variant }: { slug: string; variant: ArticleVariant }) {
  const { prev, next } = neighborSlugs(slug);
  if (prev === null && next === null) return null;
  return (
    <nav className="node-section flex justify-between gap-4 text-sm">
      {prev !== null ? (
        <NeighborLink slug={prev} variant={variant} labelKey="panel.prev" />
      ) : (
        <span />
      )}
      {next !== null ? (
        <NeighborLink slug={next} variant={variant} labelKey="panel.next" />
      ) : (
        <span />
      )}
    </nav>
  );
}

export function NodeArticle({
  slug,
  variant,
  headerExtra,
}: {
  slug: string;
  variant: ArticleVariant;
  headerExtra?: ReactNode;
}) {
  const node = getNode(slug);
  const Heading = variant === "page" ? "h1" : "h2";
  const SectionHeading = variant === "page" ? "h2" : "h3";
  const status = label(`status.${slug}`);
  const numberWords = nodeSlot(slug, "Words next to the number");

  return (
    <article className="prose-measure" data-testid={`article-${variant}`}>
      <header>
        {headerExtra}
        <Heading
          id={variant === "panel" ? "panel-heading" : undefined}
          tabIndex={variant === "panel" ? -1 : undefined}
          className="text-lg font-semibold flex items-baseline gap-2"
        >
          {node.anonymous ? <Lock /> : null}
          <span>{node.displayName}</span>
        </Heading>
        <p className="node-header-meta">
          <DateRange start={node.start} end={node.end} />
          <SlotInline slot={label(`lane.${node.lane}`)} />
          {slotRenders(status) ? (
            <span>
              <SlotInline slot={status} />
            </span>
          ) : null}
        </p>
      </header>

      <VisualSection node={node} />

      {node.oneNumber ? (
        <section className="node-section" data-testid="one-number">
          <p className="fig-row">
            <FigCount fig={node.oneNumber} big />
          </p>
          {slotRenders(numberWords) ? (
            <p className="text-sm text-muted">
              <SlotInline slot={numberWords} />
            </p>
          ) : null}
        </section>
      ) : null}

      {FOUR_PARTS.map((part) => {
        const slot = nodeSlot(slug, part.slotKey);
        if (!slotRenders(slot)) return null;
        return (
          <section key={part.labelKey} className="node-section">
            <SectionHeading>
              <SlotInline slot={label(part.labelKey)} />
            </SectionHeading>
            <SlotBlock slot={slot} />
          </section>
        );
      })}

      {node.money ? <DealBlock money={node.money} headingLevel={SectionHeading} /> : null}

      <PrevNextRow slug={slug} variant={variant} />
    </article>
  );
}
