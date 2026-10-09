// Dates come from data/ as YYYY-MM-DD, or YYYY-MM when only the month is
// known. Everything formats on the server, in UTC, from calendar dates, so
// nothing shifts by a day. Never a dash between two dates: the words
// between dates are Cruz's (common.to, common.now).

export type DatePrecision = "month" | "day";

export function precisionOf(date: string): DatePrecision {
  return date.length === 7 ? "month" : "day";
}

function utc(date: string): Date {
  const iso = precisionOf(date) === "month" ? `${date}-01` : date;
  return new Date(`${iso}T00:00:00Z`);
}

const dayFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const monthFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  year: "numeric",
});

const monthOnlyFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
});

const yearFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
});

/** Shows a date at its own precision: "Mar 16, 2026" or "Jul 2022". */
export function formatDate(date: string): string {
  const d = utc(date);
  return precisionOf(date) === "month" ? monthFormat.format(d) : dayFormat.format(d);
}

/** Short month name for axis labels, from code, as data: "Sep". */
export function formatMonthShort(month: string): string {
  return monthOnlyFormat.format(utc(month));
}

export function formatYear(date: string): string {
  return yearFormat.format(utc(date));
}

export function yearOf(date: string): number {
  return Number(date.slice(0, 4));
}

/**
 * Day number on a continuous UTC scale, for drawing only. A month-only
 * start reads as the first of that month; a month-only end as the last day
 * of it (docs/BUILD-SPEC.md section 5).
 */
export function dayNumber(date: string, edge: "start" | "end"): number {
  let d = utc(date);
  if (precisionOf(date) === "month" && edge === "end") {
    d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  }
  return Math.floor(d.getTime() / 86_400_000);
}

/** The first day of the month after the given date, as a day number. */
export function monthEndDayNumber(yearMonth: string): number {
  const d = utc(yearMonth);
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) / 86_400_000);
}

/** Every YYYY-MM from one month to another, both included. */
export function monthRange(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = [Number(from.slice(0, 4)), Number(from.slice(5, 7))];
  const [ty, tm] = [Number(to.slice(0, 4)), Number(to.slice(5, 7))];
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}
