import type { Fig as FigValue, MoneyFig } from "@/lib/types";
import { formatAmount, formatCount } from "@/lib/money";
import { formatDate } from "@/lib/dates";
import { label } from "@/lib/server/content";
import { SlotInline } from "./SlotText";
import { TagChip } from "./Tag";

// Every number on the site shows its tag and its as-of date, and the
// approximate word where the figure is approximate (CLAUDE.md).

function FigShell({
  display,
  approx,
  tag,
  asOf,
  big,
}: {
  display: string;
  approx: boolean;
  tag: FigValue["tag"];
  asOf: string;
  big?: boolean;
}) {
  return (
    <span className="fig-row">
      <span className={big ? "num text-2xl font-semibold" : "num"}>
        {approx ? (
          <>
            <SlotInline slot={label("common.approx")} />{" "}
          </>
        ) : null}
        {display}
      </span>
      <TagChip tag={tag} />
      <span className="fig-asof">
        <SlotInline slot={label("common.asof")} /> {formatDate(asOf)}
      </span>
    </span>
  );
}

/** A count with its tag and as-of date. */
export function FigCount({ fig, big }: { fig: FigValue; big?: boolean }) {
  return (
    <FigShell
      display={formatCount(fig.value)}
      approx={fig.approx === true}
      tag={fig.tag}
      asOf={fig.asOf}
      big={big}
    />
  );
}

/** A money amount with its tag and as-of date. Behind the password. */
export function FigMoney({ fig, big }: { fig: MoneyFig; big?: boolean }) {
  return (
    <FigShell
      display={formatAmount(fig.amount)}
      approx={fig.approx}
      tag={fig.tag}
      asOf={fig.asOf}
      big={big}
    />
  );
}
