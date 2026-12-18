import type { MetadataRoute } from "next";

import { resolvePublicSiteOrigin } from "@/lib/seo/public-page-seo";

/** robots.txt for the college this hostname serves: the public site, not its admin or APIs. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await resolvePublicSiteOrigin();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
