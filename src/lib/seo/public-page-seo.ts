import type { Metadata } from "next";
import { headers } from "next/headers";

import { siteMetadataV1 } from "@/data/v1/site-metadata";
import type { CollegeSiteV1Data, NavItemV1 } from "@/data/v1/types";
import type { PublishedContactV1 } from "@/lib/platform/v1/site-config";

export async function resolvePublicSiteOrigin(): Promise<string> {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "localhost:3000";
  const hostname = host.split(":")[0]?.trim().toLowerCase() ?? "";
  const local =
    !hostname || hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  const proto =
    headerStore.get("x-forwarded-proto") ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function navPath(href: string): string {
  if (!href.startsWith("/")) return "";
  return href.length > 1 ? href.replace(/\/$/, "") : href;
}

export function absolutePublicUrl(origin: string, path: string): string {
  if (path === "/" || path === "") return origin;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${normalized}`;
}

function siteKeywords(collegeName: string): string[] {
  return siteMetadataV1.keywords.map((word) =>
    word === siteMetadataV1.shortName ? collegeName : word,
  );
}

export function defaultSiteDescription(collegeName: string): string {
  return siteMetadataV1.description.replaceAll(siteMetadataV1.shortName, collegeName);
}

export function buildNavPageDescription(
  page: NavItemV1,
  collegeName: string,
  sectionLabel?: string | null,
): string {
  const fromContent = page.content ? stripHtml(page.content) : "";
  if (fromContent.length >= 40) {
    return fromContent.length > 160 ? `${fromContent.slice(0, 157)}…` : fromContent;
  }
  if (sectionLabel) {
    return `${page.label} — ${sectionLabel} at ${collegeName}. Official college information, updates, and resources.`;
  }
  return `${page.label} — official information from ${collegeName}.`;
}

type MetadataInput = {
  collegeName: string;
  title: string;
  description: string;
  path: string;
  origin: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  /** When set, used as the document title instead of `{title} | {collegeName}`. */
  documentTitle?: string;
  /** The college asked search engines to leave this page out. */
  noIndex?: boolean;
};

function buildMetadataCore({
  collegeName,
  title,
  description,
  path,
  origin,
  logoUrl,
  faviconUrl,
  documentTitle,
  noIndex = false,
}: MetadataInput): Metadata {
  const url = absolutePublicUrl(origin, path);
  const absoluteTitle = documentTitle ?? `${title} | ${collegeName}`;
  const images = logoUrl?.trim()
    ? [{ url: logoUrl.trim(), alt: `${collegeName} logo` }]
    : undefined;

  return {
    title: { absolute: absoluteTitle },
    description,
    keywords: siteKeywords(collegeName),
    applicationName: collegeName,
    alternates: { canonical: url },
    openGraph: {
      title: absoluteTitle,
      description,
      url,
      type: path === "/" ? "website" : "article",
      locale: "en_IN",
      siteName: collegeName,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: logoUrl ? "summary_large_image" : "summary",
      title: absoluteTitle,
      description,
      ...(images ? { images: [images[0].url] } : {}),
    },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    ...collegeIcons(faviconUrl),
  };
}

/** The college's own favicon, when it uploaded one; otherwise the layout default stays. */
export function collegeIcons(faviconUrl: string | null | undefined): Pick<Metadata, "icons"> {
  const url = faviconUrl?.trim();
  if (!url) return {};
  return { icons: { icon: url, shortcut: url, apple: url } };
}

export function buildHomeMetadata(
  data: CollegeSiteV1Data,
  origin: string,
  contact?: PublishedContactV1 | null,
): Metadata {
  const collegeName = data.header.collegeNameEn;
  const description = defaultSiteDescription(collegeName);
  const cityState = [contact?.city, contact?.state].filter(Boolean).join(", ");
  // The Home menu item's search options, when the college set them.
  const homeSeo = data.navigation.items.find((item) => item.href === "/")?.seo;
  const documentTitle =
    homeSeo?.title ?? (cityState ? `${collegeName} | ${cityState}` : `${collegeName} | Patna, Bihar`);

  return buildMetadataCore({
    collegeName,
    title: collegeName,
    description: homeSeo?.description ?? description,
    path: "/",
    origin,
    logoUrl: data.header.logoUrl,
    faviconUrl: data.header.faviconUrl,
    documentTitle,
  });
}

export function buildNavPageMetadata(params: {
  data: CollegeSiteV1Data;
  page: NavItemV1;
  path: string;
  origin: string;
  sectionLabel?: string | null;
}): Metadata {
  const collegeName = params.data.header.collegeNameEn;
  const seo = params.page.seo;
  return buildMetadataCore({
    collegeName,
    title: params.page.label,
    // The college's own search title is used as written, without the college name added.
    documentTitle: seo?.title ?? undefined,
    description:
      seo?.description ??
      buildNavPageDescription(params.page, collegeName, params.sectionLabel),
    path: params.path,
    origin: params.origin,
    logoUrl: params.data.header.logoUrl,
    faviconUrl: params.data.header.faviconUrl,
    noIndex: seo?.noIndex ?? false,
  });
}

type StructuredDataInput = {
  data: CollegeSiteV1Data;
  origin: string;
  path: string;
  page?: NavItemV1 | null;
  trail?: NavItemV1[] | null;
  contact?: PublishedContactV1 | null;
};

export function buildPublicStructuredData(input: StructuredDataInput): Record<string, unknown> {
  const { data, origin, path, page, trail, contact } = input;
  const collegeName = data.header.collegeNameEn;
  const orgId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;
  const pageUrl = absolutePublicUrl(origin, path);

  const organization: Record<string, unknown> = {
    "@type": ["CollegeOrUniversity", "EducationalOrganization"],
    "@id": orgId,
    name: collegeName,
    alternateName: data.header.collegeNameHi || undefined,
    url: origin,
  };

  if (data.footer.address?.trim()) {
    organization.address = {
      "@type": "PostalAddress",
      streetAddress: data.footer.address,
      addressCountry: contact?.country?.trim() || "IN",
    };
  }
  if (contact?.email?.trim()) organization.email = contact.email.trim();
  if (contact?.phone?.trim()) organization.telephone = contact.phone.trim();
  if (data.header.logoUrl?.trim()) {
    organization.logo = data.header.logoUrl.trim();
    organization.image = data.header.logoUrl.trim();
  }

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": websiteId,
    url: origin,
    name: collegeName,
    inLanguage: "en-IN",
    publisher: { "@id": orgId },
  };

  const graph: Record<string, unknown>[] = [organization, website];

  const breadcrumbItems: Record<string, unknown>[] = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: origin,
    },
  ];

  if (trail?.length) {
    trail.forEach((item, index) => {
      if (!item.href.startsWith("/")) return;
      breadcrumbItems.push({
        "@type": "ListItem",
        position: index + 2,
        name: item.label,
        item: absolutePublicUrl(origin, navPath(item.href) || "/"),
      });
    });
  } else if (path !== "/") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: page?.label ?? path,
      item: pageUrl,
    });
  }

  if (breadcrumbItems.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    });
  }

  if (page && path !== "/") {
    const plainBody = page.content ? stripHtml(page.content) : "";
    const hasArticleBody = plainBody.length >= 80;
    const webPage: Record<string, unknown> = {
      "@type": hasArticleBody ? "Article" : "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: page.label,
      isPartOf: { "@id": websiteId },
      about: { "@id": orgId },
      inLanguage: "en-IN",
    };

    if (hasArticleBody) {
      webPage.headline = page.label;
      webPage.articleBody = plainBody.slice(0, 8000);
      webPage.author = { "@id": orgId };
      webPage.publisher = { "@id": orgId };
    }

    graph.push(webPage);
  } else if (path === "/") {
    graph.push({
      "@type": "WebPage",
      "@id": `${origin}/#homepage`,
      url: origin,
      name: collegeName,
      description: defaultSiteDescription(collegeName),
      isPartOf: { "@id": websiteId },
      about: { "@id": orgId },
      inLanguage: "en-IN",
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
