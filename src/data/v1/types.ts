/** Fallback tokens for the Institutional Classic layout when branding is not published yet. */
export const collegeV1Theme = {
  primary: "#002147",
  primaryHover: "#001a38",
  accent: "#f4c430",
  background: "#ffffff",
  text: "#0f172a",
  headingFont: "Source Serif 4",
  bodyFont: "Inter",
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
  logoUrl?: string | null;
  /** Browser-tab icon the college uploaded; the platform default when absent. */
  faviconUrl?: string | null;
  accreditationBannerSrc: string;
  accreditationBannerAlt: string;
};

export type NavItemKindV1 = "page" | "dropdown" | "external";

/** Search engine options a college set for one page; empty values fall back to the page title and content. */
export type PageSeoV1 = {
  title: string | null;
  description: string | null;
  /** Keep the page out of search results and the sitemap. */
  noIndex: boolean;
  /** When the page last changed (ISO), for the sitemap. */
  updatedAt: string | null;
};

export type NavItemV1 = {
  id?: string;
  label: string;
  href: string;
  itemType?: NavItemKindV1;
  hasDropdown?: boolean;
  isActive?: boolean;
  openInNewTab?: boolean;
  /** Icon name shown beside the label; absent when the college hid it. */
  icon?: string | null;
  content?: string | null;
  seo?: PageSeoV1;
  children?: NavItemV1[];
};

export type NavigationV1Data = {
  items: NavItemV1[];
};

/** CMS page managed outside the main nav (policies, legal, etc.). */
export type SitePageV1 = {
  id: string;
  title: string;
  href: string;
  content: string | null;
  seo?: PageSeoV1;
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
  adNo?: string;
  title: string;
  date: string;
  linkKind?: "url" | "document";
  href: string;
  mediaId?: string | null;
  mediaFileName?: string | null;
  isNew?: boolean;
  scope?: "platform" | "college";
  publishedAt?: string;
};

export type NoticeUpdatesV1Data = {
  sectionTitle: string;
  viewAllLabel: string;
  viewAllHref: string;
  items: NoticeItemV1[];
};

export type CourseV1 = {
  id: string;
  title: string;
  duration: string;
  href: string;
  imageUrl: string | null;
};

export type CoursesV1Data = {
  eyebrow: string;
  sectionTitle: string;
  subtitle: string;
  items: CourseV1[];
};

export type PrincipalMessageV1Data = {
  sectionTitle: string;
  name: string;
  designation: string;
  message: string;
  readMoreHref: string;
  /** From the Principal photo slot in Media Uploads. */
  photoUrl: string | null;
};

export type LeaderV1 = {
  id: string;
  name: string;
  role: string;
  badgeColor: string;
  photoUrl: string | null;
};

export type LeadershipV1Data = {
  eyebrow: string;
  sectionTitle: string;
  subtitle: string;
  items: LeaderV1[];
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
  caption?: string | null;
};

export type GalleryTabV1 = {
  id: string;
  label: string;
  images: GalleryImageV1[];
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
  tabs?: GalleryTabV1[];
};

export type FooterLinkV1 = {
  label: string;
  href: string;
};

export type FooterContactLineV1 = {
  label: string;
  value: string;
  href?: string;
};

export type FooterV1Data = {
  collegeNameEn: string;
  collegeNameHi: string;
  logoUrl?: string | null;
  universityName?: string | null;
  universityUrl?: string | null;
  affiliationLabel?: string | null;
  address: string;
  quickLinksTitle: string;
  quickLinks: FooterLinkV1[];
  importantLinksTitle: string;
  importantLinks: FooterLinkV1[];
  contactTitle: string;
  contactLines: FooterContactLineV1[];
  legalLinks: FooterLinkV1[];
  copyright: string;
};

export type CampusGalleryPageV1Data = {
  tabs: GalleryTabV1[];
};

export type CollegeSiteV1Data = {
  header: HeaderV1Data;
  navigation: NavigationV1Data;
  sitePages: SitePageV1[];
  carousel: CarouselV1Data;
  noticeUpdates: NoticeUpdatesV1Data;
  importantLinks: ImportantLinksV1Data;
  loginForm: LoginFormV1Data;
  aboutIntroRow: AboutIntroRowV1Data;
  campusGallery: CampusGalleryV1Data;
  galleryPage: CampusGalleryPageV1Data;
  brandBar: BrandBarV1Data;
  footer: FooterV1Data;
  /** Optional "Courses Offered" carousel; absent when the college has it off. */
  courses?: CoursesV1Data | null;
  /** Optional "Our College Leadership" section; absent when the college has it off. */
  leadership?: LeadershipV1Data | null;
  /** Principal's photo and message; used by the "Carousel + notices" homepage layout. */
  principalMessage?: PrincipalMessageV1Data | null;
};
