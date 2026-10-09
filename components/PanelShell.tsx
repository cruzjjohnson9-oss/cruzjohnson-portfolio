"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

// The side panel's behavior (docs/BUILD-SPEC.md section 9). It is a
// labeled complementary region, not a modal, at 1024 px and wider; under
// 1024 px it covers the page and everything behind it goes inert. Focus
// moves to the panel heading on open and back to the node that opened it
// on close: the timeline link where the timeline shows, else the list
// link. Esc closes. Left and right arrows step to the neighboring node
// with router.replace, so Back still closes the panel.

function focusNode(slug: string): void {
  for (const id of [`node-link-${slug}`, `list-link-${slug}`]) {
    const el = document.getElementById(id);
    if (el && el.getClientRects().length > 0) {
      el.focus();
      return;
    }
  }
}

export function PanelShell({
  slug,
  prevSlug,
  nextSlug,
  closeText,
  backText,
  regionLabel,
  children,
}: {
  slug: string;
  prevSlug: string | null;
  nextSlug: string | null;
  closeText?: string;
  backText?: string;
  regionLabel: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);

  // A soft navigation away from /work (the header links stay reachable
  // at 1024 px and wider) leaves the slot's old content mounted. Render
  // nothing once the route no longer matches.
  const active = pathname.startsWith("/work/");

  const close = useCallback(() => {
    // The panel only mounts on a soft navigation, which pushed an entry.
    if (window.history.length > 1) router.back();
    else router.push("/");
  }, [router]);

  useEffect(() => {
    if (!active) return;
    document.getElementById("panel-heading")?.focus();

    // Under 1024 px the panel covers the page: everything behind it goes
    // inert (the page content, header and footer included, plus the skip
    // link), not just main.
    const panel = ref.current;
    const media = window.matchMedia("(max-width: 1023.98px)");
    const behind = (): Element[] => {
      const frame = document.querySelector(".site-frame");
      const out: Element[] = [];
      if (frame) {
        for (const child of Array.from(frame.children)) {
          if (panel && (child === panel || child.contains(panel))) continue;
          out.push(child);
        }
      }
      const skip = document.querySelector(".skip-link");
      if (skip) out.push(skip);
      return out;
    };
    const applyInert = () => {
      for (const el of behind()) {
        if (media.matches) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      }
    };
    applyInert();
    media.addEventListener("change", applyInert);
    return () => {
      media.removeEventListener("change", applyInert);
      for (const el of behind()) el.removeAttribute("inert");
      focusNode(slug);
    };
  }, [active, slug]);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      const target = event.target as HTMLElement;
      const tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "ArrowLeft" && prevSlug) {
        event.preventDefault();
        router.replace(`/work/${prevSlug}`);
      } else if (event.key === "ArrowRight" && nextSlug) {
        event.preventDefault();
        router.replace(`/work/${nextSlug}`);
      }
    },
    [close, nextSlug, prevSlug, router],
  );

  if (!active) return null;

  return (
    <aside
      ref={ref}
      className="panel-aside"
      aria-label={regionLabel}
      data-testid="panel"
      onKeyDown={onKeyDown}
    >
      <p className="flex justify-between gap-4 mb-3 text-sm">
        {backText !== undefined ? (
          <button type="button" className="panel-close" onClick={close}>
            {backText}
          </button>
        ) : (
          <span />
        )}
        {closeText !== undefined ? (
          <button type="button" className="panel-close" onClick={close} data-testid="panel-close">
            {closeText}
          </button>
        ) : null}
      </p>
      {children}
    </aside>
  );
}
