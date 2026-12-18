import type { PublishedStaffV1 } from "@/lib/platform/v1/site-config";
import {
  contactFormTypeBySlug,
  type ContactFormType,
} from "@/shared/validation/college-contact-message.validation";

import { ContactFormV1 } from "./contact-form/ContactFormV1";
import { StaffListV1 } from "./staff/StaffListV1";

type ContentPart =
  | { kind: "html"; html: string }
  | { kind: "form"; formType: ContactFormType }
  | { kind: "staff"; staffType: "teaching" | "non-teaching" }
  | { kind: "columns"; count: 2 | 3; columns: ContentPart[][] };

/** Removes scripts and inline event handlers from page HTML. */
export function pageHtml(html: string) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

/**
 * Blocks placed in the page editor: <div data-contact-form="rti"></div>,
 * <div data-staff-list="teaching"></div> and column rows,
 * <div data-columns="2"><div data-column>…</div>…</div>. Forms and staff lists
 * are replaced by the real components, also inside columns.
 */
const PAGE_BLOCK =
  /<div\b[^>]*\bdata-(contact-form|staff-list)="([a-z-]+)"[^>]*>\s*<\/div>|<div\b[^>]*\bdata-columns="(\d)"[^>]*>/gi;

const DIV_TAG = /<div\b[^>]*>|<\/div>/gi;

/** False for chunks that are only whitespace or empty paragraphs, such as the one the editor adds after a block. */
function hasContent(html: string) {
  return html.replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim().length > 0;
}

/** The index just past the </div> that closes the div whose opening tag ends at `from`, or -1. */
function closingDivEnd(html: string, from: number) {
  DIV_TAG.lastIndex = from;
  let depth = 1;
  for (let tag = DIV_TAG.exec(html); tag; tag = DIV_TAG.exec(html)) {
    depth += tag[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return DIV_TAG.lastIndex;
  }
  return -1;
}

/** The inner HTML of each top-level div in `html` (the columns of a column row). */
function childDivs(html: string) {
  const children: string[] = [];
  const open = /<div\b[^>]*>/gi;
  for (let tag = open.exec(html); tag; tag = open.exec(html)) {
    const innerStart = open.lastIndex;
    const end = closingDivEnd(html, innerStart);
    if (end < 0) break;
    children.push(html.slice(innerStart, end - "</div>".length));
    open.lastIndex = end;
  }
  return children;
}

/** Splits page HTML around its blocks, so each renders where it was placed. */
function splitContent(html: string): ContentPart[] {
  const parts: ContentPart[] = [];
  const pattern = new RegExp(PAGE_BLOCK.source, "gi");
  let last = 0;
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    const before = html.slice(last, match.index);
    if (hasContent(before)) parts.push({ kind: "html", html: before });
    last = pattern.lastIndex;

    if (match[3]) {
      // A column row: find its end, then parse each column on its own.
      const end = closingDivEnd(html, pattern.lastIndex);
      if (end < 0) {
        last = match.index;
        break;
      }
      const inner = html.slice(pattern.lastIndex, end - "</div>".length);
      const columns = childDivs(inner).map((column) => splitContent(column));
      if (columns.some((column) => column.length > 0)) {
        parts.push({ kind: "columns", count: match[3] === "3" ? 3 : 2, columns });
      }
      last = end;
      pattern.lastIndex = end;
    } else if (match[1] === "staff-list") {
      parts.push({ kind: "staff", staffType: match[2] === "non-teaching" ? "non-teaching" : "teaching" });
    } else {
      const type = contactFormTypeBySlug(match[2]);
      if (type) parts.push({ kind: "form", formType: type.slug });
    }
  }
  const rest = html.slice(last);
  if (hasContent(rest)) parts.push({ kind: "html", html: rest });
  return parts;
}

type PageContentV1Props = {
  /** Page HTML from the editor; pass it through pageHtml first. */
  html: string;
  staff?: PublishedStaffV1 | null;
};

/** Page content from the editor, with its forms, staff lists and column rows. */
export function PageContentV1({ html, staff }: PageContentV1Props) {
  const parts = html ? splitContent(html) : [];
  if (parts.length === 0) {
    return <p className="text-sm text-slate-500">This page has no content yet.</p>;
  }
  return <Parts parts={parts} staff={staff} />;
}

function Parts({ parts, staff }: { parts: ContentPart[]; staff?: PublishedStaffV1 | null }) {
  return parts.map((part, index) => {
    const spacing = index > 0 ? "my-10" : "mb-10";
    switch (part.kind) {
      case "html":
        return <div key={index} className="college-page" dangerouslySetInnerHTML={{ __html: part.html }} />;
      case "form":
        return (
          <div key={index} className={`${spacing} max-w-3xl`}>
            <ContactFormV1 formType={part.formType} />
          </div>
        );
      case "staff":
        return (
          <div key={index} className={spacing}>
            <StaffListV1
              kind={part.staffType}
              members={(part.staffType === "teaching" ? staff?.teaching : staff?.nonTeaching) ?? []}
            />
          </div>
        );
      case "columns":
        return (
          <div
            key={index}
            className={`${spacing} grid grid-cols-1 gap-x-10 gap-y-8 ${
              part.count === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
            }`}
          >
            {part.columns.map((column, columnIndex) => (
              <div key={columnIndex} className="min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <Parts parts={column} staff={staff} />
              </div>
            ))}
          </div>
        );
    }
  });
}
