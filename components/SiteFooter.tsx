import { label } from "@/lib/server/content";
import { SlotInline, slotRenders } from "./SlotText";

// footer.line renders only if Cruz wrote one. Contact links come only
// from content/, added by him (Q14: none yet).

export function SiteFooter() {
  const line = label("footer.line");
  if (!slotRenders(line)) return null;
  return (
    <footer className="page-gutter border-t border-line mt-12 py-6 text-sm text-muted">
      <p>
        <SlotInline slot={line} />
      </p>
    </footer>
  );
}
