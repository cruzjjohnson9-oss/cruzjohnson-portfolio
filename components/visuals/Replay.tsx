"use client";

import { useEffect, useState, type ReactNode } from "react";

// Motion only on click (CLAUDE.md). The server renders the end state;
// clicking Replay remounts the stage with data-playing set, which runs
// the CSS animations once, from the start to the end state, where they
// stay. The button appears only after hydration, so there is no dead
// control without JavaScript. Under prefers-reduced-motion the CSS
// disables every animation and hides the button.

export function ReplayGroup({
  children,
  buttonText,
}: {
  children: ReactNode;
  buttonText?: string;
}) {
  const [run, setRun] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div>
      <div key={run} data-playing={run > 0 ? "" : undefined}>
        {children}
      </div>
      {mounted && buttonText !== undefined ? (
        <p className="mt-2">
          <button type="button" className="replay-button" onClick={() => setRun((r) => r + 1)}>
            {buttonText}
          </button>
        </p>
      ) : null}
    </div>
  );
}
