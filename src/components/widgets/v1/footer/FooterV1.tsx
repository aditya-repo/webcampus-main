import type { FooterV1Data } from "@/data/v1/types";
import { collegeMark } from "@/lib/college-mark";

import { CollegeLogo } from "../CollegeLogo";

type FooterV1Props = {
  data: FooterV1Data;
};

function FooterLinkList({
  title,
  links,
}: {
  title: string;
  links: FooterV1Data["quickLinks"];
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <a
              href={link.href}
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FooterV1({ data }: FooterV1Props) {
  return (
    <footer className="mt-auto bg-[var(--college-primary)] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-3 lg:gap-8">
          <div className="lg:pr-6 lg:border-r lg:border-white/15">
            {data.logoUrl ? (
              <CollegeLogo
                src={data.logoUrl}
                size={56}
                className="mb-4 h-14 w-14 rounded-full bg-white object-contain"
              />
            ) : (
              <div
                className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/80 text-xs font-bold"
                aria-hidden
              >
                {collegeMark(data.collegeNameEn)}
              </div>
            )}
            <p className="text-sm font-semibold leading-snug">{data.collegeNameEn}</p>
            <p className="mt-1 text-sm text-slate-300">{data.collegeNameHi}</p>
            {data.universityName ? (
              <p className="mt-3 text-sm leading-snug text-slate-300">
                {data.affiliationLabel ? `${data.affiliationLabel} ` : null}
                {data.universityUrl ? (
                  <a
                    href={data.universityUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:underline"
                  >
                    {data.universityName}
                  </a>
                ) : (
                  <span className="text-white">{data.universityName}</span>
                )}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:border-r lg:border-white/15 lg:px-6">
            <FooterLinkList title={data.quickLinksTitle} links={data.quickLinks} />
            <FooterLinkList
              title={data.importantLinksTitle}
              links={data.importantLinks}
            />
          </div>

          <div className="lg:pl-2">
            <h3 className="text-sm font-semibold text-white">{data.contactTitle}</h3>
            <dl className="mt-3 space-y-1.5 text-sm leading-snug">
              {data.contactLines.map((line) => (
                <div
                  key={line.label}
                  className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3"
                >
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-white/55">
                    {line.label}
                  </dt>
                  <dd className="min-w-0 text-slate-200">
                    {line.href ? (
                      <a href={line.href} className="hover:text-white hover:underline">
                        {line.value}
                      </a>
                    ) : (
                      line.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 sm:text-sm"
            aria-label="Legal"
          >
            {data.legalLinks.map((link, index) => (
              <span key={link.href + link.label} className="inline-flex items-center">
                {index > 0 ? (
                  <span className="mx-2 text-white/40" aria-hidden>|</span>
                ) : null}
                <a href={link.href} className="hover:text-white hover:underline">
                  {link.label}
                </a>
              </span>
            ))}
          </nav>
          <p className="text-xs text-slate-400 sm:text-sm">{data.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
