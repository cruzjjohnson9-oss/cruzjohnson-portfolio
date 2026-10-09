"use client";

import { useRef, useState, type ReactNode } from "react";

// A milestone tick: a thin vertical line that is a button. Activating it
// shows a small callout with the tick's date, name, number and Cruz's
// tick line (all server-rendered children). Esc closes it and focus
// returns to the tick.

export function TickCallout({
  left,
  ariaLabel,
  tlIdx,
  children,
}: {
  left: number;
  ariaLabel: string;
  tlIdx: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <span onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="tl-tick"
        style={{ left: `${left}%` }}
        aria-expanded={open}
        aria-label={ariaLabel}
        data-tl-idx={tlIdx}
        onClick={() => setOpen((o) => !o)}
      />
      {open ? (
        <div
          className="tl-callout"
          style={{ left: `${Math.min(left, 72)}%`, top: "100%" }}
        >
          {children}
        </div>
      ) : null}
    </span>
  );
}
