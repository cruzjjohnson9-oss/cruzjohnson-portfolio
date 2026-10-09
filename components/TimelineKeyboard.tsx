"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The timeline is one tab stop with a roving tabindex. Left and right
// arrows move focus between all 16 nodes in data/facts.json order
// (data-tl-idx); Home and End jump to the first and the last. Enter
// activates the native link or button.

function items(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-tl-idx]")).sort(
    (a, b) => Number(a.dataset.tlIdx) - Number(b.dataset.tlIdx),
  );
}

export function TimelineKeyboard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    items(root).forEach((el, i) => {
      el.tabIndex = i === 0 ? 0 : -1;
    });
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Esc from the timeline closes an open panel (the panel is a
    // complementary region beside it at 1024 px and wider).
    if (event.key === "Escape" && document.querySelector(".panel-aside")) {
      event.preventDefault();
      window.history.back();
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const root = ref.current;
    if (!root) return;
    const list = items(root);
    const current = list.indexOf(document.activeElement as HTMLElement);
    if (current === -1) return;
    event.preventDefault();
    let next = current;
    if (event.key === "ArrowLeft") next = Math.max(0, current - 1);
    else if (event.key === "ArrowRight") next = Math.min(list.length - 1, current + 1);
    else if (event.key === "Home") next = 0;
    else next = list.length - 1;
    list.forEach((el) => {
      el.tabIndex = -1;
    });
    const target = list[next];
    if (target) {
      target.tabIndex = 0;
      target.focus();
    }
  };

  return (
    <div ref={ref} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}
