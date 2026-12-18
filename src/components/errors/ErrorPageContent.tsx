import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The body of the site's error pages (not found, something went wrong). Uses
 * the college's theme variables when they are set, and neutral colours when
 * not (an unknown address, or the theme itself could not load). Works in both
 * server and client components.
 */

const PRIMARY = "var(--college-primary, #1e3a8a)";

type Kind = "not-found" | "error";

const COPY: Record<Kind, { code: string; eyebrow: string; title: string; message: string }> = {
  "not-found": {
    code: "404",
    eyebrow: "Error 404",
    title: "Page not found",
    message:
      "The page you are looking for may have been moved, renamed or is no longer available. Check the address, or continue from one of the pages below.",
  },
  error: {
    code: "500",
    eyebrow: "Something went wrong",
    title: "This page could not load",
    message:
      "We could not load this page right now. This is usually temporary: please try again in a moment.",
  },
};

export function ErrorPageContent({
  kind,
  suggestions = [],
  action,
  reference,
  showNotices = true,
}: {
  kind: Kind;
  /** The college's own pages, offered as places to continue. */
  suggestions?: Array<{ label: string; href: string }>;
  /** An extra first button, such as "Try again". */
  action?: ReactNode;
  /** An error reference to quote when reporting a problem. */
  reference?: string | null;
  showNotices?: boolean;
}) {
  const copy = COPY[kind];
  return (
    <section className="relative isolate w-full overflow-hidden px-4 py-14 sm:px-6 sm:py-20 lg:py-24" aria-labelledby="error-page-title">
      {/* A large, faint status code behind the message. */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none text-center font-serif text-[9rem] font-bold leading-none opacity-[0.06] sm:text-[14rem] lg:text-[18rem]"
        style={{ color: PRIMARY }}
      >
        {copy.code}
      </p>

      <div className="mx-auto max-w-2xl text-center">
        <span
          className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: `color-mix(in srgb, ${PRIMARY} 10%, white)`, color: PRIMARY }}
          aria-hidden
        >
          {kind === "not-found" ? <CompassIcon /> : <AlertIcon />}
        </span>
        <p
          className="mt-5 text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: "var(--college-accent, #b45309)" }}
        >
          {copy.eyebrow}
        </p>
        <h1
          id="error-page-title"
          className="mt-2 font-serif text-3xl font-semibold sm:text-4xl"
          style={{ color: PRIMARY }}
        >
          {copy.title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">{copy.message}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {action}
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ background: PRIMARY, outlineColor: PRIMARY }}
          >
            <HomeIcon />
            Go to homepage
          </Link>
          {showNotices ? (
            <Link
              href="/notices"
              className="inline-flex h-11 items-center gap-2 rounded-lg border bg-white px-5 text-sm font-semibold transition hover:bg-slate-50"
              style={{ borderColor: PRIMARY, color: PRIMARY }}
            >
              View notices
            </Link>
          ) : null}
        </div>

        {suggestions.length > 0 ? (
          <nav aria-label="Pages you may be looking for" className="mt-10 border-t border-slate-200 pt-6">
            <p className="text-sm font-medium text-slate-500">You may be looking for</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {suggestions.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-700 transition hover:border-[var(--college-primary,#1e3a8a)] hover:text-[var(--college-primary,#1e3a8a)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {reference ? (
          <p className="mt-8 text-xs text-slate-400">
            Reference: <code className="font-mono">{reference}</code>
          </p>
        ) : null}
      </div>
    </section>
  );
}

function CompassIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}
