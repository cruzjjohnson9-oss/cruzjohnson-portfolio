"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

// Fills the hidden next input from the query string after load. Wrapped
// in Suspense so the page stays static. Without JavaScript the field
// stays empty and sign-in goes to the home page.

function Field() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  return <input type="hidden" name="next" value={next} />;
}

export function NextField() {
  return (
    <Suspense fallback={<input type="hidden" name="next" value="" />}>
      <Field />
    </Suspense>
  );
}
