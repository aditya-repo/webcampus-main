import type { CollegeSiteV1Data, NavItemV1 } from "@/data/v1/types";
import type { ResolvedBranding } from "@/lib/platform/v1/load-college-site";
import { SYSTEM_GALLERY_NAV_PATH } from "@/shared/reserved-site-paths";
import type { PublishedStaffV1 } from "@/lib/platform/v1/site-config";
import {
  contactFormTypeBySlug,
  type ContactFormType,
} from "@/shared/validation/college-contact-message.validation";

import { CollegeChrome } from "./CollegeChrome";
import { CollegeScrollReveal } from "./CollegeScrollReveal";
import { ContactFormV1 } from "./contact-form/ContactFormV1";
import { CampusGalleryPageV1 } from "./gallery/CampusGalleryPageV1";
import { StaffListV1 } from "./staff/StaffListV1";

type CollegePageProps = {
  data: CollegeSiteV1Data;
  branding: ResolvedBranding;
  path: string;
  page: NavItemV1;
  sectionLabel?: string | null;
  staff?: PublishedStaffV1 | null;
};

function pageHtml(html: string) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

type ContentPart =
  | { kind: "html"; html: string }
  | { kind: "form"; formType: ContactFormType }
  | { kind: "staff"; staffType: "teaching" | "non-teaching" };

/**
 * Blocks placed in the page editor: <div data-contact-form="rti"></div> and
 * <div data-staff-list="teaching"></div>. Each is replaced by the real component.
 */
const PAGE_BLOCK = /<div\b[^>]*\bdata-(contact-form|staff-list)="([a-z-]+)"[^>]*>\s*<\/div>/gi;

/** False for chunks that are only whitespace or empty paragraphs, such as the one the editor adds after a block. */
function hasContent(html: string) {
  return html.replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim().length > 0;
}

/** Splits page HTML around its contact form blocks, so each form renders where it was placed. */
function splitContent(html: string): ContentPart[] {
  const parts: ContentPart[] = [];
  let last = 0;
  for (const match of html.matchAll(PAGE_BLOCK)) {
    const before = html.slice(last, match.index);
    if (hasContent(before)) parts.push({ kind: "html", html: before });
    if (match[1] === "staff-list") {
      parts.push({ kind: "staff", staffType: match[2] === "non-teaching" ? "non-teaching" : "teaching" });
    } else {
      const type = contactFormTypeBySlug(match[2]);
      if (type) parts.push({ kind: "form", formType: type.slug });
    }
    last = (match.index ?? 0) + match[0].length;
  }
  const rest = html.slice(last);
  if (hasContent(rest)) parts.push({ kind: "html", html: rest });
  return parts;
}

export function CollegePage({ data, branding, path, page, sectionLabel, staff }: CollegePageProps) {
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
  const parts = html ? splitContent(html) : [];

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
        {parts.length > 0 ? (
          parts.map((part, index) =>
            part.kind === "html" ? (
              <div key={index} className="college-page" dangerouslySetInnerHTML={{ __html: part.html }} />
            ) : part.kind === "form" ? (
              <div key={index} className={index > 0 ? "my-10 max-w-3xl" : "mb-10 max-w-3xl"}>
                <ContactFormV1 formType={part.formType} />
              </div>
            ) : (
              <div key={index} className={index > 0 ? "my-10" : "mb-10"}>
                <StaffListV1
                  kind={part.staffType}
                  members={(part.staffType === "teaching" ? staff?.teaching : staff?.nonTeaching) ?? []}
                />
              </div>
            ),
          )
        ) : (
          <p className="text-sm text-slate-500">This page has no content yet.</p>
        )}
      </CollegeScrollReveal>
    </CollegeChrome>
  );
}
