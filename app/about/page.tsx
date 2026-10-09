import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ABOUT_ENABLED } from "@/lib/config";
import { ABOUT_PART_KEYS, aboutSlot, label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotBlock, SlotInline, slotRenders } from "@/components/SlotText";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function generateMetadata(): Metadata {
  return {
    title: slotString(label("title.about")),
    description: slotString(label("meta.about")),
  };
}

// The optional About page: every part is Cruz's and optional. A part left
// empty renders nothing (a marker in previews). The parts carry no
// visible sub-headings: their heading keys are slot names, not site text.
export default function AboutPage() {
  if (!ABOUT_ENABLED) notFound();
  return (
    <>
      <SiteHeader isHome={false} />
      <main id="main" className="page-gutter site-main prose-measure pb-12">
        <h1 className="text-xl font-semibold mb-4">
          <SlotInline slot={label("about.heading")} />
        </h1>
        {ABOUT_PART_KEYS.map((key) => {
          const slot = aboutSlot(key);
          if (!slotRenders(slot)) return null;
          return (
            <section key={key} className="node-section">
              <SlotBlock slot={slot} />
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </>
  );
}
