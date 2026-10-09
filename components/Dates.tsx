import { formatDate } from "@/lib/dates";
import { label } from "@/lib/server/content";
import { SlotInline } from "./SlotText";

// Never an en or em dash between two dates: the start, Cruz's word
// (common.to), then the end; common.now for an ongoing end (CLAUDE.md,
// docs/BUILD-SPEC.md section 12).

export function DateRange({ start, end }: { start: string; end: string | null }) {
  if (end === start) {
    return <span className="num">{formatDate(start)}</span>;
  }
  return (
    <span className="num">
      {formatDate(start)} <SlotInline slot={label(end === null ? "common.now" : "common.to")} />
      {end === null ? null : <> {formatDate(end)}</>}
    </span>
  );
}
