"use client";

import { useState, type ReactNode } from "react";

// The disclosure button beside the collapsed 2022 origin node. It
// unfolds the node in place into the four stores (server-rendered
// children) and folds it back. The node's name itself still opens its
// panel.

export function OriginFold({
  expandText,
  collapseText,
  children,
}: {
  expandText?: string;
  collapseText?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (expandText === undefined && collapseText === undefined) return null;
  return (
    <>
      <button
        type="button"
        className="tl-origin-fold"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? (collapseText ?? expandText) : (expandText ?? collapseText)}
      </button>
      {open ? children : null}
    </>
  );
}
