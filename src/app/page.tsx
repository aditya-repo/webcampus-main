import type { Metadata } from "next";

import { CollegeSite } from "@/components/widgets/v1/CollegeSite";
import { StructuredData } from "@/components/seo/structured-data";
import {
  buildHomeMetadata,
  buildPublicStructuredData,
  resolvePublicSiteOrigin,
} from "@/lib/seo/public-page-seo";
import { loadCollegeSite } from "@/lib/platform/v1/load-college-site";

export async function generateMetadata(): Promise<Metadata> {
  const site = await loadCollegeSite();
  const origin = await resolvePublicSiteOrigin();
  return buildHomeMetadata(site.data, origin, site.contact);
}

export default async function Home() {
  const site = await loadCollegeSite();
  const origin = await resolvePublicSiteOrigin();
  const structuredData = buildPublicStructuredData({
    data: site.data,
    origin,
    path: "/",
    contact: site.contact,
  });

  return (
    <>
      <StructuredData data={structuredData} />
      <CollegeSite data={site.data} branding={site.branding} />
    </>
  );
}
