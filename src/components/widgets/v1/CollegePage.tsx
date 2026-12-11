import type { CollegeSiteV1Data, NavItemV1 } from "@/data/v1/types";
import type { ResolvedBranding } from "@/lib/platform/v1/load-college-site";
import { SYSTEM_GALLERY_NAV_PATH } from "@/shared/reserved-site-paths";
import { contactFormTypeByPath } from "@/shared/validation/college-contact-message.validation";

import { CollegeChrome } from "./CollegeChrome";
import { CollegeScrollReveal } from "./CollegeScrollReveal";
import { ContactFormV1 } from "./contact-form/ContactFormV1";
import { CampusGalleryPageV1 } from "./gallery/CampusGalleryPageV1";

type CollegePageProps = {
  data: CollegeSiteV1Data;
  branding: ResolvedBranding;
  path: string;
  page: NavItemV1;
  sectionLabel?: string | null;
};

function pageHtml(html: string) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

export function CollegePage({ data, branding, path, page, sectionLabel }: CollegePageProps) {
  const isGalleryPage = path.toLowerCase() === SYSTEM_GALLERY_NAV_PATH;

  if (isGalleryPage) {
    return (
      <CollegeChrome data={data} branding={branding} currentPath={path}>
        <CollegeScrollReveal as="header" className="border-b border-slate-200">
          <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
            {sectionLabel ? (
              <p className="text-[11px] font-semibold tracking-[0.22em] text-slate-500 uppercase">
                {sectionLabel}
              </p>
            ) : null}
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[var(--college-primary)] sm:text-5xl">
              {page.label}
            </h1>
            <span className="mt-5 block h-1 w-14 bg-[var(--college-accent)]" aria-hidden />
          </div>
        </CollegeScrollReveal>
        <CollegeScrollReveal delay={60}>
          <CampusGalleryPageV1 data={data.galleryPage} />
        </CollegeScrollReveal>
      </CollegeChrome>
    );
  }

  const html = page.content?.trim() ? pageHtml(page.content) : "";
  const formType = contactFormTypeByPath(path);

  return (
    <CollegeChrome data={data} branding={branding} currentPath={path}>
      <CollegeScrollReveal as="header" className="border-b border-slate-200">
        <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          {sectionLabel ? (
            <p className="text-[11px] font-semibold tracking-[0.22em] text-slate-500 uppercase">
              {sectionLabel}
            </p>
          ) : null}
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[var(--college-primary)] sm:text-5xl">
            {page.label}
          </h1>
          <span className="mt-5 block h-1 w-14 bg-[var(--college-accent)]" aria-hidden />
        </div>
      </CollegeScrollReveal>
      <CollegeScrollReveal as="article" delay={80} className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {html ? (
          <div className="college-page" dangerouslySetInnerHTML={{ __html: html }} />
        ) : formType ? null : (
          <p className="text-sm text-slate-500">This page has no content yet.</p>
        )}
        {formType ? (
          <div className={html ? "mt-10 max-w-3xl" : "max-w-3xl"}>
            <ContactFormV1 key={formType.slug} formType={formType.slug} />
          </div>
        ) : null}
      </CollegeScrollReveal>
    </CollegeChrome>
  );
}
