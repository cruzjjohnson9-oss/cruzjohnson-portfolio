import type { Slot } from "./types";

// Preview builds show a marker where a slot is empty. The submitted build
// renders nothing for an empty slot: hide when VERCEL_ENV is production or
// when SLOTS=hide is set (docs/BUILD-SPEC.md section 12). The switch runs
// on the server at build time.
export const showMarkers = !(
  process.env.VERCEL_ENV === "production" || process.env.SLOTS === "hide"
);

const OPEN = "[Cruz writes: ";

/** The visible marker for an empty slot. Names the slot, never wording. */
export function markerText(slot: Pick<Slot, "file" | "key">): string {
  return `${OPEN}${slot.file}: ${slot.key}]`;
}

/**
 * The slot's text for attribute and metadata contexts (titles, accessible
 * names). Empty slot: the marker in preview, nothing in the submitted build.
 */
export function slotString(slot: Slot): string | undefined {
  if (slot.text !== null) return slot.text;
  return showMarkers ? markerText(slot) : undefined;
}
