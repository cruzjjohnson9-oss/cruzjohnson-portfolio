import type { CSSProperties, ReactNode } from "react";
import type { Fig } from "@/lib/types";
import { FigCount } from "@/components/Fig";

/** Animation order variables for a replay step (see globals.css). */
export function animVars(i: number, step?: string): CSSProperties {
  const vars: Record<string, string | number> = { "--i": i };
  if (step !== undefined) vars["--step"] = step;
  return vars as CSSProperties;
}

// Shared pieces for the 12 visuals. Three kinds of text appear in a
// visual (data/visuals/README.md):
//   - asFound: real text from a real artifact; renders as given.
//   - working: a workingLabel or Claude's working description; renders
//     only styled like a slot marker, so previews flag it for Cruz.
//   - invented: demo data; always next to the demo tag.

/** Real text found in a real artifact. Renders exactly as given. */
export function AsFound({ text, mono }: { text: string; mono?: boolean }) {
  return <span className={mono ? "font-mono text-[0.8125em]" : undefined}>{text}</span>;
}

/** A working label or working description, styled like a slot marker. */
export function WorkingLabel({ text }: { text: string }) {
  return <span className="working-label">{text}</span>;
}

/** The vertical HTML list of a visual: the view under 768 px and the text
 * alternative for screen readers. */
export function VisList({ children }: { children: ReactNode }) {
  return <ol className="vis-list">{children}</ol>;
}

export function VisListItem({ children }: { children: ReactNode }) {
  return <li>{children}</li>;
}

/** A labeled figure line inside a visual's list. */
export function VisFig({ fig, labelNode }: { fig: Fig; labelNode: ReactNode }) {
  return (
    <span className="fig-row">
      <FigCount fig={fig} />
      {labelNode}
    </span>
  );
}

// --- SVG helpers ---------------------------------------------------------

const MONO_CHAR_WIDTH = 6.63; // IBM Plex Mono at 11 px

/** asFound text inside an SVG. */
export function SvgText({
  x,
  y,
  text,
  anchor,
  muted,
  size,
}: {
  x: number;
  y: number;
  text: string;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
  size?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor ?? "start"}
      fontSize={size ?? 12}
      className={muted ? "svg-muted" : undefined}
    >
      {text}
    </text>
  );
}

/** A working label inside an SVG, styled like a slot marker. */
export function SvgWorking({
  x,
  y,
  text,
  anchor,
}: {
  x: number;
  y: number;
  text: string;
  anchor?: "start" | "middle";
}) {
  const width = text.length * MONO_CHAR_WIDTH + 8;
  const left = anchor === "middle" ? x - width / 2 : x;
  return (
    <g>
      <rect
        x={left}
        y={y - 12}
        width={width}
        height={16}
        className="svg-working-bg"
      />
      <text
        x={anchor === "middle" ? x : x + 4}
        y={y}
        textAnchor={anchor === "middle" ? "middle" : "start"}
        className="svg-working-text"
      >
        {text}
      </text>
    </g>
  );
}

/** Width estimate for a mono asFound label inside an SVG. */
export function monoWidth(text: string, size = 11): number {
  return text.length * (size * 0.603) + 8;
}
