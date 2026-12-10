import { aboutIntroRowV1Data } from "./about-intro-row";
import { brandBarV1Data } from "./brand-bar";
import { campusGalleryV1Data } from "./campus-gallery";
import { carouselV1Data } from "./carousel";
import { footerV1Data } from "./footer";
import { headerV1Data } from "./header";
import { importantLinksV1Data } from "./important-links";
import { loginFormV1Data } from "./login-form";
import { navigationV1Data } from "./navigation";
import { noticeUpdatesV1Data } from "./notice-updates";
import type { CollegeSiteV1Data } from "./types";

export { siteMetadataV1 } from "./site-metadata";
export { collegeV1Theme } from "./types";
export type * from "./types";

export const collegeSiteV1Data: CollegeSiteV1Data = {
  header: headerV1Data,
  navigation: navigationV1Data,
  sitePages: [],
  carousel: carouselV1Data,
  noticeUpdates: noticeUpdatesV1Data,
  importantLinks: importantLinksV1Data,
  loginForm: loginFormV1Data,
  aboutIntroRow: aboutIntroRowV1Data,
  campusGallery: campusGalleryV1Data,
  galleryPage: { tabs: [] },
  brandBar: brandBarV1Data,
  footer: footerV1Data,
};
