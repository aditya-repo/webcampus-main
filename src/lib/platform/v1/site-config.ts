/**
 * v1 client for the separately deployed admin API.
 * Source of truth: webcampus-admin `GET /api/openapi`.
 *
 * Call this from server code only. `WEBCAMPUS_ADMIN_API_URL` is not public.
 * Leave it unset and this returns null, so the static college site keeps rendering.
 * Unknown JSON fields are ignored. A different X-Api-Version is refused.
 * Profile and contact are optional so an older admin API still loads.
 */

const API_VERSION = "v1";

export type PublishedNavItemV1 = {
  id: string;
  label: string;
  itemType: string;
  slug: string | null;
  displayOrder: number;
  openInNewTab: boolean;
  icon?: string | null;
  content?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
  updatedAt?: string;
  children: PublishedNavItemV1[];
};

export type PublishedSitePageV1 = {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
  updatedAt?: string;
};

export type PublishedBrandingV1 = {
  id: string;
  tenantId: string;
  templateId: string;
  headerLayout: string;
  footerLayout: string;
  heroLayout?: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  headingFont: string | null;
  bodyFont: string | null;
  logoUrl: string | null;
  logoDarkUrl: string | null;
  faviconUrl: string | null;
  bannerUrl: string | null;
  noticeEnabled: boolean;
  noticeBackgroundColor: string | null;
  noticeTextColor: string | null;
  noticeMessage: string | null;
  noticeSpeed: string;
  createdAt: string;
  updatedAt: string;
};

export type PublishedCollegeV1 = {
  collegeName: string;
  collegeNameHindi: string | null;
  aboutCollege: string | null;
  vision: string | null;
  motto: string | null;
  values: string | null;
  tagline: string | null;
  establishmentYear: number | null;
  institutionType: string | null;
  affiliationType?: string | null;
  universityName: string | null;
  officialWebsite: string | null;
};

export type PublishedContactV1 = {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  country: string | null;
  pinCode: string | null;
  phone: string | null;
  alternatePhone: string | null;
  email: string | null;
  admissionEmail: string | null;
  mapUrl: string | null;
};

export type PublishedSiteConfigV1 = {
  apiVersion: "v1";
  resolvedBy: "slug" | "domain";
  tenant: {
    id: string;
    slug: string;
    name: string;
    status: string;
  };
  profile?: PublishedCollegeV1 | null;
  contact?: PublishedContactV1 | null;
  branding: PublishedBrandingV1 | null;
  navigation: PublishedNavItemV1[];
  sitePages?: PublishedSitePageV1[];
  noticeUpdates?: PublishedNoticeUpdatesV1 | null;
  importantLinks?: PublishedImportantLinksV1 | null;
  footerLinks?: PublishedFooterLinksV1 | null;
  siteImages?: PublishedSiteImagesV1 | null;
  /** Present only when the college turned on "Courses Offered" and listed a course. */
  courses?: PublishedCoursesV1 | null;
  /** Present only when the college turned on "Our College Leadership" and listed someone. */
  leadership?: PublishedLeadershipV1 | null;
  /** Present only once the college has written the principal's message. */
  principalMessage?: PublishedPrincipalMessageV1 | null;
  staff?: PublishedStaffV1 | null;
};

export type PublishedCourseV1 = {
  id: string;
  title: string;
  duration: string;
  href: string;
  imageUrl: string | null;
};

export type PublishedCoursesV1 = {
  enabled: boolean;
  eyebrow: string;
  sectionTitle: string;
  subtitle: string;
  items: PublishedCourseV1[];
};

export type PublishedPrincipalMessageV1 = {
  sectionTitle: string;
  name: string;
  designation: string;
  message: string;
  readMoreHref: string;
};

export type PublishedLeaderV1 = {
  id: string;
  name: string;
  role: string;
  badgeColor: string;
  photoUrl: string | null;
};

export type PublishedLeadershipV1 = {
  enabled: boolean;
  eyebrow: string;
  sectionTitle: string;
  subtitle: string;
  items: PublishedLeaderV1[];
};

export type PublishedStaffMemberV1 = {
  id: string;
  name: string;
  photoUrl: string | null;
  designation: string;
  department: string;
  subject: string | null;
  qualification: string | null;
};

/** Published members of the Faculty directory, for the staff list blocks on pages. */
export type PublishedStaffV1 = {
  teaching: PublishedStaffMemberV1[];
  nonTeaching: PublishedStaffMemberV1[];
};

export type PublishedSiteImagesV1 = {
  collegeImageUrl: string | null;
  principalImageUrl: string | null;
  carouselImageUrls: string[];
  galleryTabs: PublishedGalleryTabV1[];
  featuredGalleryImages: PublishedGalleryImageV1[];
};

export type PublishedGalleryTabV1 = {
  id: string;
  label: string;
  images: PublishedGalleryImageV1[];
};

export type PublishedGalleryImageV1 = {
  id: string;
  imageSrc: string;
  imageAlt: string;
  caption: string | null;
};

export type PublishedNoticeItemV1 = {
  id: string;
  adNo?: string;
  title: string;
  date: string;
  href: string;
  isNew?: boolean;
  scope?: "platform" | "college";
  publishedAt?: string;
};

export type PublishedNoticeUpdatesV1 = {
  sectionTitle: string;
  viewAllLabel: string;
  viewAllHref: string;
  items: PublishedNoticeItemV1[];
};

export type PublishedImportantLinkV1 = {
  id: string;
  label: string;
  href: string;
  icon: "user" | "document" | "calendar" | "link";
};

export type PublishedImportantLinksV1 = {
  sectionTitle: string;
  links: PublishedImportantLinkV1[];
};

export type PublishedFooterLinkV1 = {
  id: string;
  label: string;
  href: string;
};

export type PublishedFooterLinksV1 = {
  quickLinks: { title: string; links: PublishedFooterLinkV1[] };
  importantLinks: { title: string; links: PublishedFooterLinkV1[] };
};

export class PlatformApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PlatformApiError";
    this.status = status;
  }
}

/** How long a college's published site stays cached before it is fetched again. */
/**
 * A safety net only: the control plane clears the cache whenever a college
 * changes (POST /api/revalidate), and the college admin does after each save.
 */
export const SITE_CONFIG_REVALIDATE_SECONDS = 1800; // 30 minutes

/** On every college's cached site config, so one call can clear them all. */
export const SITE_CONFIG_ALL_TAG = "site-config:all";

/**
 * Cache tag for one college's published site. Staff edits expire it at once
 * (see /api/college), and the control plane clears it on every change (/api/revalidate).
 */
export function siteConfigTag(lookup: { slug: string } | { domain: string }) {
  const key = "slug" in lookup ? `slug:${lookup.slug}` : `domain:${lookup.domain}`;
  return `site-config:${key}`.slice(0, 256);
}

/**
 * Loads a college's published site. The response is cached for up to 30 minutes
 * per slug or domain (the query string is part of the cache key, so colleges
 * never share an entry). Only successful responses are cached, so an unknown
 * hostname is checked again on every request.
 */
export async function fetchPublishedSiteConfig(
  lookup: { slug: string } | { domain: string },
  init?: { signal?: AbortSignal },
): Promise<PublishedSiteConfigV1 | null> {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL;
  if (!base) throw new PlatformApiError(503, "College site API is not configured");

  const url = new URL("/api/v1/public/site-config", base);
  if ("slug" in lookup) url.searchParams.set("slug", lookup.slug);
  else url.searchParams.set("domain", lookup.domain);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "X-Api-Version": API_VERSION,
    },
    next: { revalidate: SITE_CONFIG_REVALIDATE_SECONDS, tags: [siteConfigTag(lookup), SITE_CONFIG_ALL_TAG] },
    signal: init?.signal,
  });

  if (response.status === 404) return null;

  const version = response.headers.get("X-Api-Version");
  if (version && version !== API_VERSION) {
    throw new PlatformApiError(
      response.status,
      `Admin API version ${version} is not supported by this site`,
    );
  }

  if (!response.ok) {
    throw new PlatformApiError(response.status, "Could not load the college site config");
  }

  return (await response.json()) as PublishedSiteConfigV1;
}

export type ResolvedPublishedTenantV1 = {
  apiVersion: "v1";
  resolvedBy: "slug" | "domain";
  tenant: { id: string; slug: string; name: string; status: string };
};

/** Lightweight tenant lookup for admin API proxying (one DB query, no site payload). */
export async function fetchResolvedPublishedTenant(
  lookup: { slug: string } | { domain: string },
  init?: { signal?: AbortSignal },
): Promise<ResolvedPublishedTenantV1 | null> {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL;
  if (!base) return null;

  const url = new URL("/api/v1/public/tenant", base);
  if ("slug" in lookup) url.searchParams.set("slug", lookup.slug);
  else url.searchParams.set("domain", lookup.domain);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "X-Api-Version": API_VERSION,
    },
    cache: "no-store",
    signal: init?.signal,
  });

  if (response.status === 404) return null;

  const version = response.headers.get("X-Api-Version");
  if (version && version !== API_VERSION) {
    throw new PlatformApiError(
      response.status,
      `Admin API version ${version} is not supported by this site`,
    );
  }

  if (!response.ok) {
    throw new PlatformApiError(response.status, "Could not resolve the college tenant");
  }

  return (await response.json()) as ResolvedPublishedTenantV1;
}
