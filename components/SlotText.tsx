import type { ReactNode } from "react";
import type { Slot } from "@/lib/types";
import { markerText, showMarkers } from "@/lib/slots";

// Renders one slot of Cruz's words: plain paragraphs, plus links or
// emphasis only if he writes them in Markdown. Never raw HTML. An empty
// slot shows its marker in preview builds and nothing in the submitted
// build.

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${keyBase}-${i}`;
    if (match[1] !== undefined && match[2] !== undefined) {
      out.push(
        <a key={key} href={match[2]} className="underline">
          {match[1]}
        </a>,
      );
    } else if (match[3] !== undefined) {
      out.push(<strong key={key}>{match[3]}</strong>);
    } else if (match[4] !== undefined) {
      out.push(<em key={key}>{match[4]}</em>);
    }
    last = match.index + match[0].length;
    i += 1;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Marker({ slot }: { slot: Pick<Slot, "file" | "key"> }) {
  if (!showMarkers) return null;
  return <span className="slot-marker">{markerText(slot)}</span>;
}

/** Inline slot: one line of Cruz's words, or the marker. */
export function SlotInline({ slot }: { slot: Slot }) {
  if (slot.text === null) return <Marker slot={slot} />;
  return <>{inline(slot.text, slot.key)}</>;
}

/** Block slot: Cruz's words as paragraphs, or the marker. */
export function SlotBlock({ slot }: { slot: Slot }) {
  if (slot.text === null) {
    if (!showMarkers) return null;
    return (
      <p>
        <Marker slot={slot} />
      </p>
    );
  }
  const paragraphs = slot.text.split(/\n{2,}/);
  return (
    <>
      {paragraphs.map((p, i) => (
        <p key={i} className="mb-3 last:mb-0">
          {inline(p.replace(/\n/g, " "), `${slot.key}-p${i}`)}
        </p>
      ))}
    </>
  );
}

/** True when the slot would render something (text, or a marker in preview). */
export function slotRenders(slot: Slot): boolean {
  return slot.text !== null || showMarkers;
}
