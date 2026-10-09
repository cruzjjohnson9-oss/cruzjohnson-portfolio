import type { Metadata } from "next";
import Link from "next/link";
import { getFacts } from "@/lib/server/facts";
import { homeSlot, label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { FLAGSHIP_SLUG } from "@/lib/config";
import { getNode } from "@/lib/server/facts";
import { SlotInline, slotRenders } from "@/components/SlotText";
import { FigMoney } from "@/components/Fig";
import { LockGlyph } from "@/components/Lock";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Timeline } from "@/components/Timeline";
import { NodeList } from "@/components/NodeList";
import { TestsChart } from "@/components/TestsChart";
import { NodeArticle } from "@/components/NodeArticle";

export function generateMetadata(): Metadata {
  return {
    title: slotString(label("title.home")),
    description: slotString(label("meta.home")),
  };
}

// The home page (docs/BUILD-SPEC.md section 8), top to bottom: header,
// the all-time total, the legend line, the timeline with the flagship
// panel open beside it at 1024 px and wider, the key, the tests chart,
// the plain list. The page never opens on origin-2022.
export default function HomePage() {
  const facts = getFacts();
  const legend = homeSlot("Legend line");
  const flagship = getNode(FLAGSHIP_SLUG);

  return (
    <>
      <SiteHeader isHome />
      <main id="main" className="page-gutter site-main pb-12">
        <section className="mt-2" data-testid="home-total">
          <p className="fig-row">
            <FigMoney fig={facts.totals.allTimeGross} big />
            <SlotInline slot={label("home.total.label")} />
            <Link href="/ledger" prefetch={false} className="underline text-sm">
              <SlotInline slot={label("home.total.link")} />
            </Link>
          </p>
        </section>

        {slotRenders(legend) ? (
          <p className="mt-3 text-sm text-muted flex items-baseline gap-2" data-testid="legend-line">
            <LockGlyph />
            <span>
              <SlotInline slot={legend} />
            </span>
          </p>
        ) : null}

        <div className="home-layout mt-6">
          <div>
            <Timeline />
            <TestsChart />
            <NodeList />
          </div>
          <aside className="home-flagship" aria-label={flagship.displayName} data-testid="flagship">
            <NodeArticle slug={FLAGSHIP_SLUG} variant="flagship" />
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
