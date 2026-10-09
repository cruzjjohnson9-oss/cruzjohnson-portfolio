import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// The password gate (docs/BUILD-SPEC.md section 7). The cookie holds a
// signed token, never the password: base64url of HMAC-SHA256, keyed with
// GATE_SECRET, over "v1:" + SITE_PASSWORD. Changing either variable signs
// everyone out. The gate fails closed: with either variable missing, no
// token verifies and no password matches. The two variables are read only
// here, by proxy.ts and by the verify handler. Never log their values.

export const GATE_COOKIE = "gate";

let warned = false;

function env(): { password: string; secret: string } | null {
  const password = process.env.SITE_PASSWORD;
  const secret = process.env.GATE_SECRET;
  if (!password || !secret) {
    if (!warned) {
      warned = true;
      const missing = !password ? "SITE_PASSWORD" : "GATE_SECRET";
      console.error(`gate: ${missing} is not set; the gate fails closed`);
    }
    return null;
  }
  return { password, secret };
}

/** The token a signed-in cookie must hold, or null when the gate is dark. */
export function expectedToken(): string | null {
  const e = env();
  if (!e) return null;
  return createHmac("sha256", e.secret).update(`v1:${e.password}`).digest("base64url");
}

function constantTimeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Constant-time check of a cookie value against the expected token. */
export function tokenMatches(candidate: string | undefined): boolean {
  const expected = expectedToken();
  if (!expected || !candidate) return false;
  return constantTimeEqual(candidate, expected);
}

/** Constant-time check of a submitted password. */
export function passwordMatches(submitted: string): boolean {
  const e = env();
  if (!e) return false;
  return constantTimeEqual(submitted, e.password);
}

/**
 * A safe place to return to after sign-in: starts with exactly one "/",
 * is not under /enter, holds no backslash or scheme, under 300 characters.
 */
export function safeNextPath(next: string): string {
  const ok =
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/enter") &&
    !next.includes("\\") &&
    !next.includes(":") &&
    next.length < 300;
  return ok ? next : "/";
}
