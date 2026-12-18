import type { MetadataRoute } from "next";

import type { NavItemV1 } from "@/data/v1/types";
import { loadCollegeSite } from "@/lib/platform/v1/load-college-site";
import { absolutePublicUrl, resolvePublicSiteOrigin } from "@/lib/seo/public-page-seo";
import { isReservedCollegeAdminPath } from "@/shared/reserved-site-paths";

/**
 * The site map of the college this hostname serves: home, every page in its
 * menu, its standalone pages and the notices page. Pages the college hid from
 * search engines are left out. Built per request, since one app serves many colleges.
 */

function publicPath(href: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  const path = href.split(/[?#]/)[0] ?? "";
  if (!path || isReservedCollegeAdminPath(path)) return null;
  return path.length > 1 ? path.replace(/\/$/, "") : path;
}

function lastModified(updatedAt: string | null | undefined) {
  if (!updatedAt) return undefined;
  const date = new Date(updatedAt);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, origin] = await Promise.all([loadCollegeSite(), resolvePublicSiteOrigin()]);
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();

  function add(href: string, options: { updatedAt?: string | null; noIndex?: boolean; priority: number }) {
    const path = publicPath(href);
    if (!path || options.noIndex || entries.has(path)) return;
    entries.set(path, {
      url: absolutePublicUrl(origin, path),
      lastModified: lastModified(options.updatedAt),
      changeFrequency: path === "/" || path === "/notices" ? "daily" : "weekly",
      priority: options.priority,
    });
  }

  add("/", { priority: 1 });
  add("/notices", { priority: 0.8 });

  function walk(items: NavItemV1[], depth: number) {
    for (const item of items) {
      if (item.itemType !== "dropdown") {
        add(item.href, {
          updatedAt: item.seo?.updatedAt,
          noIndex: item.seo?.noIndex,
          priority: depth === 0 ? 0.8 : 0.6,
        });
      }
      if (item.children?.length) walk(item.children, depth + 1);
    }
  }
  walk(site.data.navigation.items, 0);

  for (const page of site.data.sitePages) {
    add(page.href, { updatedAt: page.seo?.updatedAt, noIndex: page.seo?.noIndex, priority: 0.5 });
  }

  return [...entries.values()];
}
