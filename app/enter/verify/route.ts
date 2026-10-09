import { NextResponse } from "next/server";
import {
  GATE_COOKIE,
  expectedToken,
  passwordMatches,
  safeNextPath,
} from "@/lib/gate";

// POST only. Compares the submitted password in constant time. Wrong: a
// fixed wait, then /enter/retry. Right: set the HttpOnly cookie with the
// signed token (never the password) and return to the deep link if it is
// safe. There is no rate-limit store; the fixed delay and a long
// passphrase are the defense (docs/BUILD-SPEC.md section 7).

const WRONG_PASSWORD_DELAY_MS = 400;
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function POST(request: Request): Promise<NextResponse> {
  const form = await request.formData();
  const password = typeof form.get("password") === "string" ? (form.get("password") as string) : "";
  const next = typeof form.get("next") === "string" ? (form.get("next") as string) : "";

  const token = expectedToken();
  if (token === null || !passwordMatches(password)) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_PASSWORD_DELAY_MS));
    return NextResponse.redirect(new URL("/enter/retry", request.url), 303);
  }

  const response = NextResponse.redirect(new URL(safeNextPath(next), request.url), 303);
  response.cookies.set(GATE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
  return response;
}
