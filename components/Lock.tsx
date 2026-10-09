import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";

// The lock glyph on anonymous nodes: an SVG, never an emoji (CLAUDE.md).
// The drawing is hidden from screen readers; lock.spoken is what they say.

export function LockGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 14"
      width="11"
      height="13"
      className="inline-block shrink-0 align-[-1px]"
    >
      <rect x="1" y="6" width="10" height="7" rx="1" fill="var(--color-accent)" />
      <path
        d="M3.5 6V4.5a2.5 2.5 0 0 1 5 0V6"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** The lock plus its spoken text, for use inside a link or heading. */
export function Lock() {
  const spoken = slotString(label("lock.spoken"));
  return (
    <>
      <LockGlyph />
      {spoken !== undefined ? <span className="sr-only">{spoken}</span> : null}
    </>
  );
}
