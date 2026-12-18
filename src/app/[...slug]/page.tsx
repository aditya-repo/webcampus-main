import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { StructuredData } from "@/components/seo/structured-data";
import { CollegePage } from "@/components/widgets/v1/CollegePage";
import {
  findNavTrail,
  findSitePage,
  loadCollegeSite,
  sitePageToNavItem,
} from "@/lib/platform/v1/load-college-site";
import {
  buildNavPageMetadata,
  buildPublicStructuredData,
  collegeIcons,
  resolvePublicSiteOrigin,
} from "@/lib/seo/public-page-seo";
import { isReservedCollegeAdminPath } from "@/shared/reserved-site-paths";

type PageProps = {
  params: Promise<{ slug: string[] }>;
};

async function resolvePage(slug: string[]) {
  const path = `/${slug.map((part) => decodeURIComponent(part)).join("/")}`;
  if (isReservedCollegeAdminPath(path)) notFound();
  const site = await loadCollegeSite();
  const trail = findNavTrail(site.data.navigation.items, path);
  const navPage = trail ? trail[trail.length - 1] : null;
  const sitePage = navPage ? null : findSitePage(site.data.sitePages, path);
  // Form pages (/contact, /rti, …) are ordinary pages holding a contact form block,
  // so a college that deletes one no longer has that page.
  const page = navPage ?? (sitePage ? sitePageToNavItem(sitePage) : null);
  const sectionLabel = trail && trail.length > 1 ? trail[0].label : null;
  return { path, site, page, trail, sectionLabel };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { site, page, path, sectionLabel } = await resolvePage(slug);
  const name = site.data.header.collegeNameEn;
  if (!page) {
    return {
      title: { absolute: `Page not found | ${name}` },
      robots: { index: false },
      ...collegeIcons(site.data.header.faviconUrl),
    };
  }
  const origin = await resolvePublicSiteOrigin();
  return buildNavPageMetadata({ data: site.data, page, path, origin, sectionLabel });
}

export default async function PublishedPage({ params }: PageProps) {
  const { slug } = await params;
  const { path, site, page, trail, sectionLabel } = await resolvePage(slug);
  if (!page || !page.href.startsWith("/")) notFound();

  const origin = await resolvePublicSiteOrigin();
  const structuredData = buildPublicStructuredData({
    data: site.data,
    origin,
    path,
    page,
    trail,
    contact: site.contact,
  });

  return (
    <>
      <StructuredData data={structuredData} />
      <CollegePage
        data={site.data}
        branding={site.branding}
        path={path}
        page={page}
        sectionLabel={sectionLabel}
        staff={site.staff}
      />
    </>
  );
}
