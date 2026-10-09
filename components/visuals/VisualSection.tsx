import type { PortfolioNode } from "@/lib/types";
import { getVisual } from "@/lib/server/visuals";
import { label, nodeSlot } from "@/lib/server/content";
import { showMarkers, slotString } from "@/lib/slots";
import { Marker, SlotInline, slotRenders } from "@/components/SlotText";
import { RealTag } from "@/components/Tag";
import { StoreList } from "./StoreList";
import { WorkflowGraph } from "./WorkflowGraph";
import { PhaseStrip } from "./PhaseStrip";
import { StageStrip } from "./StageStrip";
import { Funnel } from "./Funnel";
import { PageMap } from "./PageMap";
import { ScheduleDial } from "./ScheduleDial";
import { ModuleDiagram } from "./ModuleDiagram";
import { PrivacyPipeline } from "./PrivacyPipeline";
import { SessionOutline } from "./SessionOutline";
import { CheckpointReplay } from "./CheckpointReplay";

// Field 2 of the panel: the node's visual, its data tag, the caption and
// the alt text (both Cruz's). The SVG part is hidden from screen readers;
// the alt text plus each visual's vertical HTML list are the text
// alternative. A missing data file shows an empty frame in preview
// builds and nothing in the submitted build.

function Graphic({ node }: { node: PortfolioNode }) {
  const visual = getVisual(node.slug);
  if (!visual) return null;
  switch (visual.kind) {
    case "store-list":
      return <StoreList data={visual.data} nameMode={node.nameMode} />;
    case "workflow-graph":
      return <WorkflowGraph data={visual.data} nameMode={node.nameMode} />;
    case "phase-strip":
      return <PhaseStrip data={visual.data} />;
    case "stage-strip":
      return <StageStrip data={visual.data} />;
    case "funnel":
      return <Funnel data={visual.data} />;
    case "page-map":
      return <PageMap data={visual.data} />;
    case "schedule-dial":
      return <ScheduleDial data={visual.data} />;
    case "module-diagram":
      return <ModuleDiagram data={visual.data} />;
    case "privacy-pipeline":
      return <PrivacyPipeline data={visual.data} />;
    case "session-outline":
      return <SessionOutline data={visual.data} slug={node.slug} />;
    case "checkpoint-replay":
      return <CheckpointReplay data={visual.data} />;
  }
}

export function VisualSection({ node }: { node: PortfolioNode }) {
  if (node.visualKind === null) return null;
  const visual = getVisual(node.slug);
  if (!visual && !showMarkers) return null;

  const caption = nodeSlot(node.slug, "Caption for the visual");
  const altText = slotString(nodeSlot(node.slug, "Alt text"));

  return (
    <figure className="vis-figure node-section" data-testid="visual" data-kind={node.visualKind}>
      <p className="mb-2">
        <RealTag />
      </p>
      {altText !== undefined ? <p className="sr-only">{altText}</p> : null}
      {visual ? <Graphic node={node} /> : <div className="h-24" data-testid="visual-empty" />}
      {slotRenders(caption) ? (
        <figcaption className="mt-2 text-sm text-muted">
          <SlotInline slot={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Shared replay button text for visuals with motion. */
export function replayButtonText(): string | undefined {
  return slotString(label("visual.replay"));
}

export { Marker };
