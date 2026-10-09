import type { MetadataRoute } from "next";

// While the site is gated, robots.txt disallows everything (CLAUDE.md).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
