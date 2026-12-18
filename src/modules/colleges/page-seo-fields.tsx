"use client";

import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX } from "@/shared/validation/page-seo.validation";

export type PageSeoValue = {
  seoTitle: string;
  seoDescription: string;
  noIndex: boolean;
};

export function pageSeoFrom(record: {
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
}): PageSeoValue {
  return {
    seoTitle: record.seoTitle ?? "",
    seoDescription: record.seoDescription ?? "",
    noIndex: record.noIndex ?? false,
  };
}

/** What to send to the API: empty fields go as null, so the page falls back to its title and content. */
export function pageSeoPayload(value: PageSeoValue) {
  return {
    seoTitle: value.seoTitle.trim() || null,
    seoDescription: value.seoDescription.trim() || null,
    noIndex: value.noIndex,
  };
}

function Counter({ length, max }: { length: number; max: number }) {
  return (
    <span className={length > max ? "text-red-600" : "text-slate-400"}>
      {length}/{max}
    </span>
  );
}

/**
 * Search engine title, description and "hide from search engines" for one
 * page, with a preview of how it shows in search results.
 */
export function PageSeoFields({
  value,
  onChange,
  fallbackTitle,
  fallbackDescription,
  path,
  errors,
  compact = false,
}: {
  value: PageSeoValue;
  onChange: (next: PageSeoValue) => void;
  /** Shown in the preview when the search title is empty. */
  fallbackTitle: string;
  fallbackDescription: string;
  path: string;
  errors?: Partial<Record<"seoTitle" | "seoDescription", string | undefined>>;
  compact?: boolean;
}) {
  const label = compact ? "text-[11px] font-medium text-slate-700" : "text-[12px] font-medium text-slate-700";
  const input = compact
    ? "mt-1 w-full rounded-md border border-slate-200 px-2 py-1.5 text-[12px] outline-none focus:border-slate-300"
    : "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]";
  const previewTitle = value.seoTitle.trim() || fallbackTitle;
  const previewDescription = value.seoDescription.trim() || fallbackDescription;

  return (
    <div className="space-y-3">
      <label className="block">
        <span className={`flex items-center justify-between ${label}`}>
          Search title
          <Counter length={value.seoTitle.trim().length} max={SEO_TITLE_MAX} />
        </span>
        <input
          value={value.seoTitle}
          onChange={(event) => onChange({ ...value, seoTitle: event.target.value })}
          placeholder={fallbackTitle}
          className={input}
        />
        {errors?.seoTitle ? <span className="mt-1 block text-[11px] text-red-600">{errors.seoTitle}</span> : null}
      </label>

      <label className="block">
        <span className={`flex items-center justify-between ${label}`}>
          Search description
          <Counter length={value.seoDescription.trim().length} max={SEO_DESCRIPTION_MAX} />
        </span>
        <textarea
          value={value.seoDescription}
          onChange={(event) => onChange({ ...value, seoDescription: event.target.value })}
          placeholder="One or two sentences on what this page is about. Empty uses the start of the page."
          rows={3}
          className={`${input} resize-y`}
        />
        {errors?.seoDescription ? (
          <span className="mt-1 block text-[11px] text-red-600">{errors.seoDescription}</span>
        ) : null}
      </label>

      <label className="flex items-start gap-2 text-[12px] text-slate-700">
        <input
          type="checkbox"
          className="mt-0.5"
          checked={value.noIndex}
          onChange={(event) => onChange({ ...value, noIndex: event.target.checked })}
        />
        <span>
          Hide from search engines
          <span className="block text-[11px] text-slate-500">
            Visitors can still open it; Google and others are asked not to list it, and it leaves the sitemap.
          </span>
        </span>
      </label>

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5" aria-label="Search result preview">
        <p className="text-[10.5px] font-medium tracking-wide text-slate-500 uppercase">Search preview</p>
        {value.noIndex ? (
          <p className="mt-1 text-[12px] text-slate-500">Hidden from search results.</p>
        ) : (
          <>
            <p className="mt-1 truncate font-mono text-[11px] text-emerald-700">{path}</p>
            <p className="truncate text-[14px] text-blue-800">{previewTitle}</p>
            <p className="line-clamp-2 text-[12px] text-slate-600">{previewDescription}</p>
          </>
        )}
      </div>
    </div>
  );
}
