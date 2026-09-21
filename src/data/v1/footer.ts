import type { FooterV1Data } from "./types";

export const footerV1Data: FooterV1Data = {
  collegeNameEn: "SP Verma College",
  collegeNameHi: "एस.पी. वर्मा महाविद्यालय",
  address: "Bihta, Patna – 801106, Bihar, India",
  quickLinksTitle: "Quick Links",
  quickLinks: [
    { label: "Sitemap", href: "#sitemap" },
    { label: "RTI", href: "#rti" },
    { label: "ICC", href: "#icc" },
    { label: "SC/ST Cell", href: "#sc-st-cell" },
    { label: "EWS", href: "#ews" },
  ],
  importantLinksTitle: "Important Links",
  importantLinks: [
    { label: "Webmail", href: "#webmail" },
    { label: "Intranet", href: "#intranet" },
    { label: "Library", href: "#library" },
    { label: "HPC Facility", href: "#hpc" },
    { label: "CMS Login", href: "#cms-login" },
  ],
  followUsTitle: "Follow Us",
  socials: [
    { id: "social-x", label: "X", href: "#x", platform: "x" },
    { id: "social-linkedin", label: "LinkedIn", href: "#linkedin", platform: "linkedin" },
    { id: "social-youtube", label: "YouTube", href: "#youtube", platform: "youtube" },
    { id: "social-instagram", label: "Instagram", href: "#instagram", platform: "instagram" },
    { id: "social-facebook", label: "Facebook", href: "#facebook", platform: "facebook" },
  ],
  locationMap: {
    embedSrc:
      "https://www.google.com/maps?q=SP+Verma+College+Patna+Bihar&hl=en&z=14&output=embed",
    title: "SP Verma College on Google Maps",
  },
  legalLinks: [
    { label: "Accessibility", href: "#accessibility" },
    { label: "Terms of Use", href: "#terms" },
    { label: "Privacy Policy", href: "#privacy" },
    { label: "Hyperlinking Policy", href: "#hyperlinking" },
    { label: "Copyright", href: "#copyright" },
  ],
  copyright: "© 2026 SP Verma College. All rights reserved.",
};
