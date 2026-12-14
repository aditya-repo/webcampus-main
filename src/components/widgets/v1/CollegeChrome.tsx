import type { CSSProperties, ReactNode } from "react";

import { FooterV1 } from "@/components/widgets/v1/footer/FooterV1";
import { HeaderV1 } from "@/components/widgets/v1/header/HeaderV1";
import { NavbarV1 } from "@/components/widgets/v1/navbar/NavbarV1";
import { NoticeBarV1 } from "@/components/widgets/v1/notice-bar/NoticeBarV1";
import type { CollegeSiteV1Data } from "@/data/v1/types";
import type { ResolvedBranding } from "@/lib/platform/v1/load-college-site";

type CollegeChromeProps = {
  data: CollegeSiteV1Data;
  branding: ResolvedBranding;
  currentPath?: string;
  children: ReactNode;
};

const headerLayouts = {
  standard: HeaderV1,
} as const;

const footerLayouts = {
  extended: FooterV1,
} as const;

export function CollegeChrome({
  data,
  branding,
  currentPath = "/",
  children,
}: CollegeChromeProps) {
  const Header = headerLayouts[branding?.headerLayout] ?? HeaderV1;
  const Footer = footerLayouts[branding?.footerLayout] ?? FooterV1;

  return (
    <div
      className="college-site flex min-h-full flex-col bg-(--college-bg) text-(--college-text)"
      style={branding.style as CSSProperties}
    >
      {branding.fontStylesheetHref ? (
        <>
          {/* The font files come from a second host: open that connection
              while the stylesheet downloads, not after it. (react-dom's
              preconnect() only reaches the browser after hydration here.) */}
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="stylesheet" href={branding.fontStylesheetHref} />
        </>
      ) : null}
      {branding.notice.enabled ? (
        <NoticeBarV1
          message={branding.notice.message}
          background={branding.notice.background}
          text={branding.notice.text}
          speed={branding.notice.speed}
        />
      ) : null}
      <Header data={data.header} />
      <NavbarV1 data={data.navigation} currentPath={currentPath} />
      <div className="flex-1">{children}</div>
      <Footer data={data.footer} />
    </div>
  );
}
