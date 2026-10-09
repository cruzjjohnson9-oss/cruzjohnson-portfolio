import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRIVACY_ENABLED } from "@/lib/config";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotBlock, SlotInline } from "@/components/SlotText";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function generateMetadata(): Metadata {
  return {
    title: slotString(label("title.privacy")),
    description: slotString(label("meta.privacy")),
  };
}

// Off until Cruz decides (lib/config.ts).
export default function PrivacyPage() {
  if (!PRIVACY_ENABLED) notFound();
  return (
    <>
      <SiteHeader isHome={false} />
      <main id="main" className="page-gutter site-main prose-measure pb-12">
        <h1 className="text-xl font-semibold mb-4">
          <SlotInline slot={label("privacy.heading")} />
        </h1>
        <SlotBlock slot={label("privacy.body")} />
      </main>
      <SiteFooter />
    </>
  );
}
