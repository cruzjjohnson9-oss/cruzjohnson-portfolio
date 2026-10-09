import type { Metadata } from "next";
import Link from "next/link";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotInline, slotRenders } from "@/components/SlotText";

export function generateMetadata(): Metadata {
  return { title: slotString(label("title.notfound")) };
}

// The custom 404. A visitor without the cookie never reaches it: proxy.ts
// sends unknown paths to /enter first.
export default function NotFound() {
  const line = label("notfound.line");
  return (
    <main id="main" className="page-gutter max-w-md pt-16">
      <h1 className="text-xl font-semibold">
        <SlotInline slot={label("notfound.heading")} />
      </h1>
      {slotRenders(line) ? (
        <p className="mt-2 text-muted">
          <SlotInline slot={line} />
        </p>
      ) : null}
      <p className="mt-6">
        <Link href="/" prefetch={false} className="underline">
          <SlotInline slot={label("notfound.link")} />
        </Link>
      </p>
    </main>
  );
}
