import type { HeaderV1Data } from "./types";

export const headerV1Data: HeaderV1Data = {
  utilityBar: {
    governmentLineEn: "Government of India | Ministry of Education",
    governmentLineHi: "भारत सरकार | शिक्षा मंत्रालय",
    accessibility: {
      decrease: "A-",
      reset: "A",
      increase: "A+",
    },
    languageToggleLabel: "हिन्दी",
    quickLinks: [
      { label: "Sitemap", href: "/sitemap.xml" },
      { label: "RTI", href: "/rti" },
      { label: "Grievance", href: "/grievance" },
      { label: "Intranet", href: "#intranet" },
    ],
  },
  collegeNameEn: "SP Verma College",
  collegeNameHi: "एस.पी. वर्मा महाविद्यालय",
  logoAlt: "SP Verma College emblem",
  accreditationBannerSrc: "/v1/header/accreditation-badges.png",
  accreditationBannerAlt:
    "Azadi Ka Amrit Mahotsav, G20 India 2023, establishment year, and NAAC accreditation",
};
