import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";
import { SlotInline, slotRenders } from "@/components/SlotText";
import { NextField } from "./NextField";

// The password form: a plain HTML POST, so it signs in with JavaScript
// off. A small client component fills the hidden next field from the
// query string after load; without JavaScript, next stays empty and
// sign-in lands on the home page. This page shows no node names, no
// numbers and no images (docs/BUILD-SPEC.md section 7).

export function EnterForm({ retry }: { retry: boolean }) {
  const heading = label("enter.heading");
  const line = label("enter.line");
  const field = slotString(label("enter.field"));
  const button = slotString(label("enter.button"));
  const error = label("enter.error");
  return (
    <main id="main" className="page-gutter max-w-md pt-16">
      <h1 className="text-xl font-semibold">
        <SlotInline slot={heading} />
      </h1>
      {slotRenders(line) ? (
        <p className="mt-2 text-muted">
          <SlotInline slot={line} />
        </p>
      ) : null}
      {retry && slotRenders(error) ? (
        <p id="enter-error" className="mt-4 border border-control rounded-sm px-3 py-2">
          <SlotInline slot={error} />
        </p>
      ) : null}
      <form method="post" action="/enter/verify" className="mt-6">
        <label htmlFor="password" className="field-label">
          {field}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="field-input"
          aria-describedby={retry ? "enter-error" : undefined}
        />
        <NextField />
        <div className="mt-4">
          <button type="submit" className="button-plain">
            {button}
          </button>
        </div>
      </form>
    </main>
  );
}
