import { nodesWithPages, getNode } from "@/lib/server/facts";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { NodeArticle, neighborSlugs } from "@/components/NodeArticle";
import { PanelShell } from "@/components/PanelShell";

// The intercepting route: a click on the timeline is a soft navigation,
// the URL becomes /work/<slug>, this slot renders the panel, and the
// timeline stays mounted beside it. A direct load, a reload, a hard link
// or JavaScript off renders app/work/[slug]/page.tsx as a full page.

export function generateStaticParams(): { slug: string }[] {
  return nodesWithPages().map((n) => ({ slug: n.slug }));
}

export const dynamicParams = false;

export default async function WorkPanel({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const node = getNode(slug);
  const { prev, next } = neighborSlugs(slug);
  return (
    <PanelShell
      slug={slug}
      prevSlug={prev}
      nextSlug={next}
      closeText={slotString(label("panel.close"))}
      backText={slotString(label("nav.back"))}
      regionLabel={node.displayName}
    >
      <NodeArticle slug={slug} variant="panel" />
    </PanelShell>
  );
}
