import { createHmac } from "node:crypto";
import type { BrowserContext } from "@playwright/test";

// Test-only gate values. These are dummies for local end-to-end runs,
// never a real password: the real SITE_PASSWORD and GATE_SECRET live
// only in environment variables outside git (docs/BUILD-SPEC.md
// section 7).
export const TEST_PASSWORD = "e2e-only-test-passphrase-correct-horse";
export const TEST_SECRET = "e2e-only-test-secret-0123456789abcdef0123456789abcdef";

export const BASE_URL = "http://127.0.0.1:3105";

/** The signed token the gate expects, computed like lib/gate.ts. */
export function gateToken(): string {
  return createHmac("sha256", TEST_SECRET).update(`v1:${TEST_PASSWORD}`).digest("base64url");
}

/** Signs a context in directly, without the form. */
export async function signIn(context: BrowserContext): Promise<void> {
  await context.addCookies([
    {
      name: "gate",
      value: gateToken(),
      url: BASE_URL,
    },
  ]);
}
