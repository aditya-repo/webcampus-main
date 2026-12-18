import type { ImportantLinkV1, ImportantLinksV1Data } from "@/data/v1/types";

type ImportantLinksV1Props = {
  data: ImportantLinksV1Data;
};

function LinkIcon({ type }: { type: ImportantLinkV1["icon"] }) {
  const common = "h-4 w-4 text-[var(--college-primary)]";
  switch (type) {
    case "user":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    case "document":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    default:
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      );
  }
}

export function ImportantLinksV1({ data }: ImportantLinksV1Props) {
  return (
    <section
      className="cw-card flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      aria-labelledby="important-links-v1-title"
    >
      <h2
        id="important-links-v1-title"
        className="cw-card-title mb-3 border-b border-slate-100 pb-2 text-base font-semibold text-[var(--college-primary)]"
      >
        {data.sectionTitle}
      </h2>
      <ul className="flex flex-1 flex-col divide-y divide-slate-100">
        {data.links.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              className="flex items-center gap-2.5 py-2 transition-colors hover:bg-slate-50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100">
                <LinkIcon type={link.icon} />
              </span>
              <span className="flex-1 text-sm font-medium text-slate-800">
                {link.label}
              </span>
              <span className="text-slate-400" aria-hidden>›</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
