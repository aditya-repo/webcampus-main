import type { Metadata } from "next";

import { StructuredData } from "@/components/seo/structured-data";
import { NoticeBoardV1 } from "@/components/widgets/v1/notice-board/NoticeBoardV1";
import { CollegeChrome } from "@/components/widgets/v1/CollegeChrome";
import {
  buildNavPageMetadata,
  buildPublicStructuredData,
  resolvePublicSiteOrigin,
} from "@/lib/seo/public-page-seo";
import { loadCollegeSite } from "@/lib/platform/v1/load-college-site";

export async function generateMetadata(): Promise<Metadata> {
  const site = await loadCollegeSite();
  const origin = await resolvePublicSiteOrigin();
  const title = site.data.noticeUpdates.sectionTitle || "Notices";
  return buildNavPageMetadata({
    data: site.data,
    page: {
      label: title,
      href: "/notices",
      itemType: "page",
      hasDropdown: false,
      openInNewTab: false,
      content: null,
      children: [],
    },
    path: "/notices",
    origin,
    sectionLabel: null,
  });
}

export default async function PublicNoticeBoardPage() {
  const site = await loadCollegeSite();
  const origin = await resolvePublicSiteOrigin();
  const structuredData = buildPublicStructuredData({
    data: site.data,
    origin,
    path: "/notices",
    page: {
      label: site.data.noticeUpdates.sectionTitle,
      href: "/notices",
      itemType: "page",
      hasDropdown: false,
      openInNewTab: false,
      content: null,
      children: [],
    },
    contact: site.contact,
  });

  return (
    <>
      <StructuredData data={structuredData} />
      <CollegeChrome data={site.data} branding={site.branding} currentPath="/notices">
        <NoticeBoardV1 data={site.data.noticeUpdates} />
      </CollegeChrome>
    </>
  );
}
