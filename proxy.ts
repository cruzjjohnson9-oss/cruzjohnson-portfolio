import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, tokenMatches } from "./lib/gate";

// The password gate (docs/BUILD-SPEC.md section 7). Proxy is the only
// place the gate is checked; pages never read cookies, so they stay
// static. The matcher is broad and the decision happens here, so files in
// public/ and unknown paths stay behind the gate too. Fail closed: with
// SITE_PASSWORD or GATE_SECRET missing, no token verifies.

const OPEN_EXACT = new Set([
  "/enter",
  "/enter/retry",
  "/enter/verify",
  "/icon.svg",
  "/favicon.ico",
  "/robots.txt",
]);

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  // No favicon.ico file exists, and letting the request through would
  // serve the custom 404 page outside the gate. Point it at the icon.
  if (pathname === "/favicon.ico") {
    const url = request.nextUrl.clone();
    url.pathname = "/icon.svg";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }

  if (OPEN_EXACT.has(pathname) || pathname.startsWith("/_next/static/")) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(GATE_COOKIE)?.value;
  if (tokenMatches(cookie)) {
    return NextResponse.next();
  }

  // No valid cookie: to /enter with the original path, URL-encoded, so
  // the gate never reveals which paths exist.
  const url = request.nextUrl.clone();
  url.pathname = "/enter";
  url.search = "";
  url.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/(.*)"],
};
