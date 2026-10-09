"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

// The side panel's behavior (docs/BUILD-SPEC.md section 9). It is a
// labeled complementary region, not a modal, at 1024 px and wider; under
// 1024 px it covers the page and the content behind it goes inert. Focus
// moves to the panel heading on open and back to the node on close. Esc
// closes. Left and right arrows step to the neighboring node with
// router.replace, so Back still closes the panel.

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
  const ref = useRef<HTMLElement>(null);

  const close = useCallback(() => {
    // The panel only mounts on a soft navigation, which pushed an entry.
    if (window.history.length > 1) router.back();
    else router.push("/");
  }, [router]);

  useEffect(() => {
    document.getElementById("panel-heading")?.focus();
    const main = document.getElementById("main");
    const media = window.matchMedia("(max-width: 1023.98px)");
    const applyInert = () => {
      if (!main) return;
      if (media.matches) main.setAttribute("inert", "");
      else main.removeAttribute("inert");
    };
    applyInert();
    media.addEventListener("change", applyInert);
    return () => {
      media.removeEventListener("change", applyInert);
      main?.removeAttribute("inert");
      document.getElementById(`node-link-${slug}`)?.focus();
    };
  }, [slug]);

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
