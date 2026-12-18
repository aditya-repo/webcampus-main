import { CarouselV1 } from "@/components/widgets/v1/carousel/CarouselV1";
import { CoursesV1 } from "@/components/widgets/v1/courses/CoursesV1";
import { LeadershipV1 } from "@/components/widgets/v1/leadership/LeadershipV1";
import { HeroWithNoticesV1 } from "@/components/widgets/v1/hero/HeroWithNoticesV1";
import { BrandBarV1 } from "@/components/widgets/v1/brand-bar/BrandBarV1";
import { CampusGalleryV1 } from "@/components/widgets/v1/gallery/CampusGalleryV1";
import { LoginFormV1 } from "@/components/widgets/v1/login-form/LoginFormV1";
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
  const splitHero = branding.heroLayout === "split-notices";
  // Split layout with a principal's message: links + principal photo + message,
  // and the portal login takes Vision & Mission's place in the about row.
  const principal = splitHero ? (data.principalMessage ?? null) : null;
  return (
    <CollegeChrome data={data} branding={branding} currentPath="/">
      {splitHero ? (
        <HeroWithNoticesV1 carousel={data.carousel} notices={data.noticeUpdates} />
      ) : (
        <CarouselV1 data={data.carousel} />
      )}
      <CollegeScrollReveal delay={0}>
        <UtilityRowV1
          showNotices={!splitHero}
          principal={principal}
          data={{
            noticeUpdates: data.noticeUpdates,
            importantLinks: data.importantLinks,
            loginForm: data.loginForm,
          }}
        />
      </CollegeScrollReveal>
      {data.courses ? (
        <CollegeScrollReveal delay={40}>
          <CoursesV1 data={data.courses} />
        </CollegeScrollReveal>
      ) : null}
      {data.leadership ? (
        <CollegeScrollReveal delay={60}>
          <LeadershipV1 data={data.leadership} />
        </CollegeScrollReveal>
      ) : null}
      <CollegeScrollReveal delay={80}>
        <AboutIntroRowV1
          data={data.aboutIntroRow}
          aside={principal ? <LoginFormV1 data={data.loginForm} /> : undefined}
        />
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
