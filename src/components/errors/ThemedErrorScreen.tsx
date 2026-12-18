"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { ErrorPageContent } from "./ErrorPageContent";

type SiteTheme = {
  collegeName: string;
  collegeNameHi: string;
  logoUrl: string | null;
  style: Record<string, string>;
  fontStylesheetHref: string | null;
  templateId: string;
};

/**
 * "Something went wrong" page. It fetches the college's name, logo and colours
 * after it appears; if that fails too (often the same outage), it stays in
 * neutral colours.
 */
export function ThemedErrorScreen({ retry, digest }: { retry: () => void; digest?: string }) {
  const [theme, setTheme] = useState<SiteTheme | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site-theme", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { theme: SiteTheme | null } | null) => setTheme(body?.theme ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div
      className="college-site flex min-h-full flex-1 flex-col bg-(--college-bg,#f8fafc) text-(--college-text,#0f172a)"
      data-appearance={theme?.templateId}
      style={(theme?.style ?? {}) as CSSProperties}
    >
      <title>{theme ? `Something went wrong | ${theme.collegeName}` : "Something went wrong"}</title>
      {theme?.fontStylesheetHref ? <link rel="stylesheet" href={theme.fontStylesheetHref} /> : null}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          {theme ? (
            <Link href="/" className="flex min-w-0 items-center gap-3">
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- any college's logo host; no optimisation needed here
                <img src={theme.logoUrl} alt="" className="h-12 w-12 shrink-0 object-contain" />
              ) : null}
              <span className="min-w-0">
                <span className="block truncate font-serif text-lg font-semibold text-[var(--college-primary)] sm:text-xl">
                  {theme.collegeName}
                </span>
                {theme.collegeNameHi ? (
                  <span className="block truncate text-sm text-slate-600">{theme.collegeNameHi}</span>
                ) : null}
              </span>
            </Link>
          ) : (
            <span className="h-12" aria-hidden />
          )}
        </div>
        <div className="h-1.5 bg-[var(--college-primary,#1e3a8a)]" aria-hidden />
      </header>

      <main className="flex flex-1 items-center">
        <ErrorPageContent
          kind="error"
          reference={digest}
          action={
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Try again
            </button>
          }
        />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        {theme ? `© ${new Date().getFullYear()} ${theme.collegeName}` : "\u00a0"}
      </footer>
    </div>
  );
}
