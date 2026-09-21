import { CarouselV1 } from "@/components/widgets/v1/carousel/CarouselV1";
import { FooterV1 } from "@/components/widgets/v1/footer/FooterV1";
import { BrandBarV1 } from "@/components/widgets/v1/brand-bar/BrandBarV1";
import { CampusGalleryV1 } from "@/components/widgets/v1/gallery/CampusGalleryV1";
import { HeaderV1 } from "@/components/widgets/v1/header/HeaderV1";
import { NavbarV1 } from "@/components/widgets/v1/navbar/NavbarV1";
import { AboutIntroRowV1 } from "@/components/widgets/v1/sections/AboutIntroRowV1";
import { UtilityRowV1 } from "@/components/widgets/v1/sections/UtilityRowV1";
import type { CollegeSiteV1Data } from "@/data/v1/types";

type CollegeSiteV1Props = {
  data: CollegeSiteV1Data;
};

/**
 * Version 1 full-page layout for the college site builder.
 */
export function CollegeSiteV1({ data }: CollegeSiteV1Props) {
  return (
    <div className="flex min-h-full flex-col bg-white text-slate-900">
      <HeaderV1 data={data.header} />
      <NavbarV1 data={data.navigation} />
      <CarouselV1 data={data.carousel} />
      <UtilityRowV1
        data={{
          noticeUpdates: data.noticeUpdates,
          importantLinks: data.importantLinks,
          loginForm: data.loginForm,
        }}
      />
      <AboutIntroRowV1 data={data.aboutIntroRow} />
      <CampusGalleryV1 data={data.campusGallery} />
      <BrandBarV1 data={data.brandBar} />
      <FooterV1 data={data.footer} />
    </div>
  );
}
