import { nodeSlot } from "@/lib/server/content";
import { SlotInline, slotRenders } from "@/components/SlotText";

/** The extra caption slot under the core-soccer-tech version strip. */
export function VersionStripCaption({ slug }: { slug: string }) {
  const slot = nodeSlot(slug, "Caption for the version strip");
  if (!slotRenders(slot)) return null;
  return (
    <p className="mt-1 text-sm text-muted">
      <SlotInline slot={slot} />
    </p>
  );
}
