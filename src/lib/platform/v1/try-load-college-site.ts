import { unstable_rethrow } from "next/navigation";

import { loadCollegeSite } from "./load-college-site";

/**
 * The college site for this request, or null when there is none (an unknown
 * hostname) or it cannot be loaded. For error pages, which must render even
 * when loading the site is what failed.
 */
export async function tryLoadCollegeSite() {
  try {
    return await loadCollegeSite();
  } catch (error) {
    const digest = (error as { digest?: unknown } | null)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_HTTP_ERROR_FALLBACK;")) return null;
    // Next's own signals (dynamic rendering, redirects) must keep propagating.
    unstable_rethrow(error);
    return null;
  }
}

/** Up to six of the college's own pages, as suggestions on an error page. */
export function suggestedLinks(
  items: Array<{ label: string; href: string; openInNewTab?: boolean; children?: Array<{ label: string; href: string; openInNewTab?: boolean }> }>,
) {
  const links: Array<{ label: string; href: string }> = [];
  for (const item of items) {
    const candidates = item.href.startsWith("/") ? [item] : (item.children ?? []);
    for (const link of candidates) {
      if (!link.href.startsWith("/") || link.href === "/" || link.openInNewTab) continue;
      if (links.some((existing) => existing.href === link.href)) continue;
      links.push({ label: link.label, href: link.href });
    }
    if (links.length >= 6) break;
  }
  return links.slice(0, 6);
}
