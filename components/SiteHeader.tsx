import Link from "next/link";
import { getFacts } from "@/lib/server/facts";
import { label } from "@/lib/server/content";
import { ABOUT_ENABLED } from "@/lib/config";
import { SlotInline } from "./SlotText";
import { homeSlot } from "@/lib/server/content";
import { slotRenders } from "./SlotText";

// The header. Cruz's name is the home page's one h1; on other pages it is
// a link home. The nav folds into a details menu on phones, so it works
// without JavaScript. nav.contact joins only once contact links exist in
// content/ (Q14: none yet).

export function SiteHeader({ isHome }: { isHome: boolean }) {
  const facts = getFacts();
  const line = homeSlot("Line under my name");
  return (
    <header className="page-gutter flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pt-6 pb-4">
      <div>
        {isHome ? (
          <h1 className="text-xl font-semibold">{facts.owner}</h1>
        ) : (
          <p className="text-xl font-semibold">
            <Link href="/" prefetch={false}>
              {facts.owner}
            </Link>
          </p>
        )}
        {isHome && slotRenders(line) ? (
          <p className="text-muted prose-measure">
            <SlotInline slot={line} />
          </p>
        ) : null}
      </div>
      <nav>
        {/* Always visible at 768 px and wider. A closed details element
            never renders its children, so the desktop nav is its own
            list. */}
        <ul className="nav-list-desktop list-none p-0 m-0">
          <li>
            <Link href="/ledger" prefetch={false} className="underline">
              <SlotInline slot={label("nav.ledger")} />
            </Link>
          </li>
          {ABOUT_ENABLED ? (
            <li>
              <Link href="/about" prefetch={false} className="underline">
                <SlotInline slot={label("nav.about")} />
              </Link>
            </li>
          ) : null}
        </ul>
        {/* On phones the nav folds into a details menu, so it works
            without JavaScript. */}
        <details className="nav-menu">
          <summary className="summary-control">
            <span className="nav-menu-open-label">
              <SlotInline slot={label("nav.menu-open")} />
            </span>
            <span className="nav-menu-close-label">
              <SlotInline slot={label("nav.menu-close")} />
            </span>
          </summary>
          <ul className="nav-menu-list list-none p-0 m-0">
            <li>
              <Link href="/ledger" prefetch={false} className="underline">
                <SlotInline slot={label("nav.ledger")} />
              </Link>
            </li>
            {ABOUT_ENABLED ? (
              <li>
                <Link href="/about" prefetch={false} className="underline">
                  <SlotInline slot={label("nav.about")} />
                </Link>
              </li>
            ) : null}
          </ul>
        </details>
      </nav>
    </header>
  );
}
