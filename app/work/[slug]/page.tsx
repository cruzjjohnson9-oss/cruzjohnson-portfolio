import type { Metadata } from "next";
import Link from "next/link";
import { nodesWithPages } from "@/lib/server/facts";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotInline } from "@/components/SlotText";
import { NodeArticle } from "@/components/NodeArticle";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// One node as a full page: a direct load, a reload, a hard link or
// JavaScript off lands here. The same content opens as a panel from the
// timeline.

export function generateStaticParams(): { slug: string }[] {
  return nodesWithPages().map((n) => ({ slug: n.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slotString(label(`title.work.${slug}`)),
    description: slotString(label(`meta.work.${slug}`)),
  };
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <>
      <SiteHeader isHome={false} />
      <main id="main" className="page-gutter site-main pb-12">
        <p className="mb-4 text-sm">
          <Link href="/" prefetch={false} className="underline">
            <SlotInline slot={label("nav.back")} />
          </Link>
        </p>
        <NodeArticle slug={slug} variant="page" />
      </main>
      <SiteFooter />
    </>
  );
}
