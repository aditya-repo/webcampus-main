/** Shared theme tokens for Version 1 layouts (IIT-style academic sites). */
export const collegeV1Theme = {
  primary: "#002147",
  primaryHover: "#001a38",
  accent: "#f4c430",
} as const;

export type UtilityBarV1Data = {
  governmentLineEn: string;
  governmentLineHi: string;
  accessibility: { decrease: string; reset: string; increase: string };
  languageToggleLabel: string;
  quickLinks: { label: string; href: string }[];
};

export type HeaderV1Data = {
  utilityBar: UtilityBarV1Data;
  collegeNameEn: string;
  collegeNameHi: string;
  logoAlt: string;
  accreditationBannerSrc: string;
  accreditationBannerAlt: string;
};

export type NavItemV1 = {
  label: string;
  href: string;
  hasDropdown?: boolean;
  isActive?: boolean;
};

export type NavigationV1Data = {
  items: NavItemV1[];
};

export type CarouselSlideV1 = {
  id: string;
  headline: string;
  subheadline: string;
  imageSrc: string;
  imageAlt: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export type CarouselV1Data = {
  slides: CarouselSlideV1[];
  autoAdvanceMs: number;
};

export type NoticeItemV1 = {
  id: string;
  title: string;
  date: string;
  href: string;
  isNew?: boolean;
};

export type NoticeUpdatesV1Data = {
  sectionTitle: string;
  viewAllLabel: string;
  viewAllHref: string;
  items: NoticeItemV1[];
};

export type ImportantLinkV1 = {
  id: string;
  label: string;
  href: string;
  icon: "user" | "document" | "calendar" | "link";
};

export type ImportantLinksV1Data = {
  sectionTitle: string;
  links: ImportantLinkV1[];
};

export type LoginFormV1Data = {
  sectionTitle: string;
  subtitle: string;
  userIdLabel: string;
  userIdPlaceholder: string;
  userIdHint: string;
  dateOfBirthLabel: string;
  dateOfBirthPlaceholder: string;
  dateOfBirthHint: string;
  submitLabel: string;
  usePasswordInsteadLabel: string;
  usePasswordInsteadHref: string;
  instructionsLabel: string;
  instructionsHref: string;
};

export type GalleryImageV1 = {
  id: string;
  imageSrc: string;
  imageAlt: string;
};

export type AboutIitV1Data = {
  titleLead: string;
  titleRest: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
};

export type VisionMissionIconV1 = "vision" | "mission" | "values";

export type VisionMissionItemV1 = {
  id: string;
  title: string;
  description: string;
  icon: VisionMissionIconV1;
};

export type VisionMissionV1Data = {
  items: VisionMissionItemV1[];
};

export type AboutIntroRowV1Data = {
  imageSrc: string;
  imageAlt: string;
  about: AboutIitV1Data;
  visionMission: VisionMissionV1Data;
};

export type BrandBarLogoV1 = {
  id: string;
  label: string;
  imageSrc: string;
  href?: string;
};

export type BrandBarV1Data = {
  bannerImageSrc?: string;
  bannerImageAlt: string;
  logos: BrandBarLogoV1[];
};

export type CampusGalleryV1Data = {
  sectionTitle: string;
  viewAllLabel: string;
  viewAllHref: string;
  imagesPerPage: number;
  images: GalleryImageV1[];
};

export type FooterLinkV1 = {
  label: string;
  href: string;
};

export type FooterSocialPlatformV1 =
  | "x"
  | "linkedin"
  | "youtube"
  | "instagram"
  | "facebook";

export type FooterSocialV1 = {
  id: string;
  label: string;
  href: string;
  platform: FooterSocialPlatformV1;
};

export type FooterV1Data = {
  collegeNameEn: string;
  collegeNameHi: string;
  address: string;
  quickLinksTitle: string;
  quickLinks: FooterLinkV1[];
  importantLinksTitle: string;
  importantLinks: FooterLinkV1[];
  followUsTitle: string;
  socials: FooterSocialV1[];
  locationMap: {
    embedSrc: string;
    title: string;
  };
  legalLinks: FooterLinkV1[];
  copyright: string;
};

export type CollegeSiteV1Data = {
  header: HeaderV1Data;
  navigation: NavigationV1Data;
  carousel: CarouselV1Data;
  noticeUpdates: NoticeUpdatesV1Data;
  importantLinks: ImportantLinksV1Data;
  loginForm: LoginFormV1Data;
  aboutIntroRow: AboutIntroRowV1Data;
  campusGallery: CampusGalleryV1Data;
  brandBar: BrandBarV1Data;
  footer: FooterV1Data;
};
