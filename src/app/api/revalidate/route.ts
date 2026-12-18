import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";

import { SITE_CONFIG_ALL_TAG, siteConfigTag } from "@/lib/platform/v1/site-config";

/**
 * Clears cached college sites, so a change made in the control plane shows
 * straight away. Called by the control plane with the shared service token.
 * Body: { "slug": "..." } or { "domain": "..." } for one college, or {} for all.
 */
export async function POST(request: Request) {
  const expected = process.env.WEBCAMPUS_ADMIN_SERVICE_TOKEN?.trim();
  const presented = request.headers.get("authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!expected || !presented || !safeEqual(presented, expected)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { slug?: unknown; domain?: unknown };
  const tag =
    typeof body.slug === "string" && body.slug
      ? siteConfigTag({ slug: body.slug })
      : typeof body.domain === "string" && body.domain
        ? siteConfigTag({ domain: body.domain })
        : SITE_CONFIG_ALL_TAG;
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tag });
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
