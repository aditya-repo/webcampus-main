import { cache } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { collegeSiteV1Data } from "@/data/v1";
import { collegeV1Theme } from "@/data/v1/types";
import type {
  CoursesV1Data,
  LeadershipV1Data,
  PrincipalMessageV1Data,
  CollegeSiteV1Data,
  FooterContactLineV1,
  NavItemKindV1,
  NavItemV1,
  PageSeoV1,
  SitePageV1,
} from "@/data/v1/types";

import { isReservedCollegeAdminPath, normalizeCollegeSitePath, SYSTEM_GALLERY_NAV_PATH } from "@/shared/reserved-site-paths";

import { resolveImplementedLayout, type HeaderLayout, type HeroLayout, type TemplateId } from "./layouts";
import {
  fetchPublishedSiteConfig,
  type PublishedBrandingV1,
  type PublishedContactV1,
  type PublishedCoursesV1,
  type PublishedLeadershipV1,
  type PublishedNavItemV1,
  type PublishedSiteConfigV1,
  type PublishedSitePageV1,
} from "./site-config";

export type ResolvedBranding = {
  /** Appearance template; CollegeChrome sets it as data-appearance for globals.css. */
  templateId: TemplateId;
  /** Desktop menu bar always; "sidebar-*" opens the phone/tablet menu as a side drawer. */
  headerLayout: HeaderLayout;
  footerLayout: "extended";
  /** Homepage top section: carousel alone, or carousel with the notices panel. */
  heroLayout: HeroLayout;
  fontStylesheetHref: string | null;
  style: Record<"--college-primary" | "--college-primary-hover" | "--college-accent" | "--college-bg" | "--college-text" | "--college-heading-font" | "--college-body-font", string>;
  notice: {
    enabled: boolean;
    message: string;
    background: string;
    text: string;
    speed: string;
  };
};

function fontStylesheet(headingFont: string, bodyFont: string) {
  const families = [...new Set([headingFont, bodyFont].map(safeFontFamily).filter(Boolean))];
  if (families.length === 0) return null;
  const query = families
    .map((family) => `family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@400;600;700`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${query}&display=swap`;
}

function safeFontFamily(value: string) {
  const trimmed = value.trim().slice(0, 80);
  if (!/^[\p{L}0-9 -]+$/u.test(trimmed)) return "";
  return trimmed;
}

function cssFont(value: string, generic: "serif" | "sans-serif") {
  const family = safeFontFamily(value);
  return family ? `"${family}", ${generic}` : generic;
}

export function resolveBranding(branding: PublishedBrandingV1 | null): ResolvedBranding {
  const layout = resolveImplementedLayout(branding);
  const primary = branding?.primaryColor || collegeV1Theme.primary;
  const hover = branding?.secondaryColor || collegeV1Theme.primaryHover;
  const accent = branding?.accentColor || collegeV1Theme.accent;
  const background = branding?.backgroundColor || collegeV1Theme.background;
  const text = branding?.textColor || collegeV1Theme.text;
  const headingFont = branding?.headingFont || collegeV1Theme.headingFont;
  const bodyFont = branding?.bodyFont || collegeV1Theme.bodyFont;

  return {
    templateId: layout.templateId,
    headerLayout: layout.headerLayout,
    footerLayout: layout.footerLayout,
    heroLayout: layout.heroLayout,
    fontStylesheetHref: fontStylesheet(headingFont, bodyFont),
    style: {
      "--college-primary": primary,
      "--college-primary-hover": hover,
      "--college-accent": accent,
      "--college-bg": background,
      "--college-text": text,
      "--college-heading-font": cssFont(headingFont, "serif"),
      "--college-body-font": cssFont(bodyFont, "sans-serif"),
    },
    notice: {
      enabled: Boolean(branding?.noticeEnabled && branding.noticeMessage?.trim()),
      message: branding?.noticeMessage?.trim() ?? "",
      background: branding?.noticeBackgroundColor || primary,
      text: branding?.noticeTextColor || "#ffffff",
      speed: branding?.noticeSpeed || "normal",
    },
  };
}

const UNIVERSITY_WEBSITES: Record<string, string> = {
  "Patliputra University": "https://www.ppup.ac.in",
  "Magadh University": "https://www.magadhuniversity.ac.in",
};

function affiliationLabel(type: string | null | undefined) {
  if (type === "Affiliated") return "An affiliated college of";
  if (type === "Constituent") return "A constituent college of";
  if (type === "Autonomous") return "An autonomous college of";
  if (type === "University Department") return "A department of";
  return "A college of";
}

function formatAddress(contact: PublishedContactV1) {
  const street = [contact.addressLine1, contact.addressLine2].filter(Boolean).join(", ");
  const locality = [contact.city, contact.pinCode].filter(Boolean).join(" – ");
  const region = [contact.state, contact.country].filter(Boolean).join(", ");
  return [street, locality, region].filter(Boolean).join(", ");
}

function telHref(phone: string) {
  const dial = phone.replace(/[^\d+]/g, "");
  return dial ? `tel:${dial}` : undefined;
}

function toContactLines(
  contact: PublishedContactV1 | null | undefined,
  fallbackAddress: string,
): FooterContactLineV1[] {
  const lines: FooterContactLineV1[] = [];
  const address = (contact ? formatAddress(contact) : "") || fallbackAddress;
  if (address) lines.push({ label: "Address", value: address });

  const phone = contact?.phone?.trim();
  if (phone) lines.push({ label: "Phone", value: phone, href: telHref(phone) });

  const alternatePhone = contact?.alternatePhone?.trim();
  if (alternatePhone) {
    lines.push({
      label: "Alt. phone",
      value: alternatePhone,
      href: telHref(alternatePhone),
    });
  }

  const email = contact?.email?.trim();
  if (email) lines.push({ label: "Email", value: email, href: `mailto:${email}` });

  const admissionEmail = contact?.admissionEmail?.trim();
  if (admissionEmail) {
    lines.push({ label: "Admissions", value: admissionEmail, href: `mailto:${admissionEmail}` });
  }

  return lines;
}

function navKind(itemType: string): NavItemKindV1 {
  if (itemType === "dropdown" || itemType === "external") return itemType;
  return "page";
}

function dedupeRootGalleryPublished(items: PublishedNavItemV1[]) {
  let seenGallery = false;
  return items.filter((item) => {
    const path = normalizeCollegeSitePath(item.slug ?? "")?.toLowerCase();
    if (path !== SYSTEM_GALLERY_NAV_PATH) return true;
    if (seenGallery) return false;
    seenGallery = true;
    return true;
  });
}

function toSeo(item: {
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
  updatedAt?: string;
}): PageSeoV1 {
  return {
    title: item.seoTitle?.trim() || null,
    description: item.seoDescription?.trim() || null,
    noIndex: item.noIndex === true,
    updatedAt: item.updatedAt ?? null,
  };
}

function toCourses(courses: PublishedCoursesV1 | null | undefined): CoursesV1Data | null {
  if (!courses?.enabled || courses.items.length === 0) return null;
  return {
    eyebrow: courses.eyebrow,
    sectionTitle: courses.sectionTitle,
    subtitle: courses.subtitle,
    items: courses.items.map(({ id, title, duration, href, imageUrl }) => ({
      id,
      title,
      duration,
      href,
      imageUrl,
    })),
  };
}

/**
 * The principal's card for the "Carousel + notices" layout. Until the college
 * writes a message, a short neutral welcome stands in, as other homepage
 * sections do with their default text.
 */
function toPrincipalMessage(config: PublishedSiteConfigV1): PrincipalMessageV1Data {
  const photoUrl = config.siteImages?.principalImageUrl?.trim() || null;
  const principal = config.principalMessage;
  if (principal?.message?.trim()) {
    return {
      sectionTitle: principal.sectionTitle,
      name: principal.name,
      designation: principal.designation,
      message: principal.message,
      readMoreHref: principal.readMoreHref,
      photoUrl,
    };
  }
  const collegeName = config.profile?.collegeName?.trim() || config.tenant.name;
  return {
    sectionTitle: "Principal's Message",
    name: "",
    designation: "Principal",
    message:
      `Welcome to ${collegeName}. We are committed to academic excellence, strong values and ` +
      "the all-round development of every student. Our dedicated faculty and supportive campus " +
      "help students discover their potential and prepare for a meaningful future.",
    readMoreHref: "",
    photoUrl,
  };
}

function toLeadership(
  leadership: PublishedLeadershipV1 | null | undefined,
): LeadershipV1Data | null {
  if (!leadership?.enabled || leadership.items.length === 0) return null;
  return {
    eyebrow: leadership.eyebrow,
    sectionTitle: leadership.sectionTitle,
    subtitle: leadership.subtitle,
    items: leadership.items.map(({ id, name, role, badgeColor, photoUrl }) => ({
      id,
      name,
      role,
      badgeColor,
      photoUrl,
    })),
  };
}

function toNavItems(items: PublishedNavItemV1[]): NavItemV1[] {
  return dedupeRootGalleryPublished([...items])
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter((item) => !isReservedCollegeAdminPath(item.slug))
    .map((item) => {
      const kind = navKind(item.itemType);
      const children = kind === "dropdown" ? toNavItems(item.children) : [];
      return {
        id: item.id,
        label: item.label,
        href: item.slug?.trim() || "#",
        itemType: kind,
        hasDropdown: kind === "dropdown",
        openInNewTab: item.openInNewTab,
        icon: item.icon ?? null,
        content: item.content ?? null,
        seo: toSeo(item),
        children,
      };
    });
}

function navPath(href: string) {
  if (!href.startsWith("/")) return "";
  return href.length > 1 ? href.replace(/\/$/, "") : href;
}

export function findNavTrail(items: NavItemV1[], path: string): NavItemV1[] | null {
  const target = path.length > 1 ? path.replace(/\/$/, "") : path;
  for (const item of items) {
    if (navPath(item.href) === target) return [item];
    if (!item.children?.length) continue;
    const trail = findNavTrail(item.children, target);
    if (trail) return [item, ...trail];
  }
  return null;
}

export function findNavPage(items: NavItemV1[], path: string): NavItemV1 | null {
  const trail = findNavTrail(items, path);
  return trail ? trail[trail.length - 1] : null;
}

function toSitePages(items: PublishedSitePageV1[] | undefined): SitePageV1[] {
  if (!items?.length) return [];
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    href: item.slug?.trim() || "#",
    content: item.content ?? null,
    seo: toSeo(item),
  }));
}

export function findSitePage(pages: SitePageV1[], path: string): SitePageV1 | null {
  const target = path.length > 1 ? path.replace(/\/$/, "") : path;
  for (const page of pages) {
    if (navPath(page.href) === target) return page;
  }
  return null;
}

export function sitePageToNavItem(page: SitePageV1): NavItemV1 {
  return {
    id: page.id,
    label: page.title,
    href: page.href,
    itemType: "page",
    content: page.content,
    seo: page.seo,
  };
}

function mergeAboutIntroRow(
  base: CollegeSiteV1Data["aboutIntroRow"],
  config: PublishedSiteConfigV1,
): CollegeSiteV1Data["aboutIntroRow"] {
  const profile = config.profile;
  const name = profile?.collegeName?.trim() || config.tenant.name;
  const aboutBody = profile?.aboutCollege?.trim();

  const visionMission = {
    ...base.visionMission,
    items: base.visionMission.items.map((item) => {
      if (item.id === "vision" && profile?.vision?.trim()) {
        return { ...item, description: profile.vision.trim() };
      }
      if (item.id === "mission" && profile?.motto?.trim()) {
        return { ...item, description: profile.motto.trim() };
      }
      if (item.id === "values" && profile?.values?.trim()) {
        return { ...item, description: profile.values.trim() };
      }
      return item;
    }),
  };

  return {
    ...base,
    imageSrc: config.siteImages?.collegeImageUrl?.trim() || base.imageSrc,
    about: {
      ...base.about,
      titleRest: name,
      ...(aboutBody ? { body: aboutBody } : {}),
    },
    visionMission,
  };
}

export function applyPublishedConfig(
  base: CollegeSiteV1Data,
  config: PublishedSiteConfigV1 | null,
): CollegeSiteV1Data {
  if (!config) return base;

  const name = config.profile?.collegeName?.trim() || config.tenant.name;
  const hindi = config.profile?.collegeNameHindi?.trim() || base.header.collegeNameHi;
  const universityName = config.profile?.universityName?.trim() || null;
  const address = config.contact ? formatAddress(config.contact) : "";

  return {
    ...base,
    header: {
      ...base.header,
      collegeNameEn: name,
      collegeNameHi: hindi,
      logoAlt: `${name} emblem`,
      logoUrl: config.branding?.logoUrl ?? null,
      faviconUrl: config.branding?.faviconUrl ?? null,
    },
    navigation:
      config.navigation.length > 0
        ? { items: toNavItems(config.navigation) }
        : base.navigation,
    sitePages: toSitePages(config.sitePages),
    aboutIntroRow: mergeAboutIntroRow(base.aboutIntroRow, config),
    carousel: {
      ...base.carousel,
      slides: base.carousel.slides.map((slide, index) => ({
        ...slide,
        imageSrc:
          config.siteImages?.carouselImageUrls[index]?.trim() || slide.imageSrc,
      })),
    },
    footer: {
      ...base.footer,
      collegeNameEn: name,
      collegeNameHi: hindi,
      logoUrl: config.branding?.logoUrl ?? null,
      universityName,
      universityUrl: universityName ? UNIVERSITY_WEBSITES[universityName] ?? null : null,
      affiliationLabel: affiliationLabel(config.profile?.affiliationType),
      address: address || base.footer.address,
      contactTitle: "Contact",
      contactLines: toContactLines(config.contact, address || base.footer.address),
      copyright: `© ${new Date().getFullYear()} ${name}. All rights reserved.`,
      ...(config.footerLinks
        ? {
            quickLinksTitle: config.footerLinks.quickLinks.title,
            quickLinks: config.footerLinks.quickLinks.links.map(({ label, href }) => ({
              label,
              href,
            })),
            importantLinksTitle: config.footerLinks.importantLinks.title,
            importantLinks: config.footerLinks.importantLinks.links.map(({ label, href }) => ({
              label,
              href,
            })),
          }
        : {}),
    },
    noticeUpdates: config.noticeUpdates ?? base.noticeUpdates,
    importantLinks: config.importantLinks ?? base.importantLinks,
    courses: toCourses(config.courses),
    leadership: toLeadership(config.leadership),
    principalMessage: toPrincipalMessage(config),
    campusGallery: mergeCampusGallery(base.campusGallery, config.siteImages),
    galleryPage: mergeGalleryPage(base.galleryPage, config.siteImages),
  };
}

function mergeGalleryPage(
  base: CollegeSiteV1Data["galleryPage"],
  siteImages: PublishedSiteConfigV1["siteImages"],
): CollegeSiteV1Data["galleryPage"] {
  const tabs = siteImages?.galleryTabs ?? [];
  if (tabs.length === 0) return base;

  return {
    tabs: tabs.map((tab) => ({
      id: tab.id,
      label: tab.label,
      images: tab.images.map((image) => ({
        id: image.id,
        imageSrc: image.imageSrc,
        imageAlt: image.imageAlt,
        caption: image.caption,
      })),
    })),
  };
}

function mergeCampusGallery(
  base: CollegeSiteV1Data["campusGallery"],
  siteImages: PublishedSiteConfigV1["siteImages"],
): CollegeSiteV1Data["campusGallery"] {
  if (!siteImages) return base;

  // Only images starred in the dashboard gallery appear on the homepage; with none
  // starred the section is hidden (no sample photos).
  const featured = siteImages.featuredGalleryImages ?? [];
  if (featured.length === 0) return { ...base, images: [] };

  return {
    ...base,
    viewAllHref: "/gallery",
    images: featured.map((image) => ({
      id: image.id,
      imageSrc: image.imageSrc,
      imageAlt: image.imageAlt,
      caption: image.caption,
    })),
  };
}

export async function resolveCollegeLookup() {
  const headerStore = await headers();
  const hostname = (headerStore.get("host") ?? "").trim().toLowerCase()
    .replace(/:\d+$/, "").replace(/\.$/, "");
  if (process.env.NODE_ENV === "development" &&
    (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]")) {
    return { slug: process.env.WEBCAMPUS_COLLEGE_SLUG || "sp-verma-college" } as const;
  }
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(hostname) ||
    hostname.length > 253) {
    notFound();
  }
  return { domain: hostname } as const;
}

export const loadCollegeSite = cache(async function loadCollegeSite() {
  const lookup = await resolveCollegeLookup();
  const config = "slug" in lookup
    ? await fetchPublishedSiteConfig(lookup).catch(() => null)
    : await fetchPublishedSiteConfig(lookup, { signal: AbortSignal.timeout(10_000) });
  if ("domain" in lookup && !config) notFound();

  return {
    data: applyPublishedConfig(collegeSiteV1Data, config),
    branding: resolveBranding(config?.branding ?? null),
    published: config !== null,
    contact: config?.contact ?? null,
    staff: config?.staff ?? { teaching: [], nonTeaching: [] },
  };
});
