import type { Tag as TagValue } from "@/lib/types";
import { tagWord, label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";

/** A figure's tag, always as a word, never color alone. */
export function TagChip({ tag }: { tag: TagValue }) {
  return <span className="tag-chip">{tagWord(tag)}</span>;
}

/** The tag on a visual drawn from a real file. */
export function RealTag() {
  const text = slotString(label("visual.tag.real"));
  if (text === undefined) return null;
  return <span className="tag-chip">{text}</span>;
}

/** The tag beside every part of a visual that uses invented demo data. */
export function DemoTag() {
  const text = slotString(label("visual.tag.demo"));
  if (text === undefined) return null;
  return <span className="tag-chip tag-demo">{text}</span>;
}
