import { CarouselV1 } from "@/components/widgets/v1/carousel/CarouselV1";
import { BrandBarV1 } from "@/components/widgets/v1/brand-bar/BrandBarV1";
import { CampusGalleryV1 } from "@/components/widgets/v1/gallery/CampusGalleryV1";
import { AboutIntroRowV1 } from "@/components/widgets/v1/sections/AboutIntroRowV1";
import { UtilityRowV1 } from "@/components/widgets/v1/sections/UtilityRowV1";
import type { CollegeSiteV1Data } from "@/data/v1/types";
import type { ResolvedBranding } from "@/lib/platform/v1/load-college-site";

import { CollegeChrome } from "./CollegeChrome";
import { CollegeScrollReveal } from "./CollegeScrollReveal";

type CollegeSiteV1Props = {
  data: CollegeSiteV1Data;
  branding: ResolvedBranding;
};

/**
 * Institutional Classic. Header and footer components are chosen from the
 * layout ids published by the control plane.
 */
export function CollegeSiteV1({ data, branding }: CollegeSiteV1Props) {
  return (
    <CollegeChrome data={data} branding={branding} currentPath="/">
      <CarouselV1 data={data.carousel} />
      <CollegeScrollReveal delay={0}>
        <UtilityRowV1
          data={{
            noticeUpdates: data.noticeUpdates,
            importantLinks: data.importantLinks,
            loginForm: data.loginForm,
          }}
        />
      </CollegeScrollReveal>
      <CollegeScrollReveal delay={80}>
        <AboutIntroRowV1 data={data.aboutIntroRow} />
      </CollegeScrollReveal>
      <CollegeScrollReveal delay={120}>
        <CampusGalleryV1 data={data.campusGallery} />
      </CollegeScrollReveal>
      <CollegeScrollReveal delay={160}>
        <BrandBarV1 data={data.brandBar} />
      </CollegeScrollReveal>
    </CollegeChrome>
  );
}
