import type { FooterSocialPlatformV1, FooterV1Data } from "@/data/v1/types";

type FooterV1Props = {
  data: FooterV1Data;
};

function SocialIcon({ platform }: { platform: FooterSocialPlatformV1 }) {
  const common = "h-5 w-5";
  switch (platform) {
    case "x":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 114.126 0 2.063 2.063 0 01-2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "instagram":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      );
    default:
      return (
        <svg className={common} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
  }
}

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
    <footer className="mt-auto bg-[#002147] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="lg:pr-6 lg:border-r lg:border-white/15">
            <div
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/80 text-xs font-bold"
              aria-hidden
            >
              SPV
            </div>
            <p className="text-sm font-semibold leading-snug">{data.collegeNameEn}</p>
            <p className="mt-1 text-sm text-slate-300">{data.collegeNameHi}</p>
            <p className="mt-3 text-sm text-slate-300">{data.address}</p>
          </div>

          <div className="lg:border-r lg:border-white/15 lg:px-6">
            <FooterLinkList title={data.quickLinksTitle} links={data.quickLinks} />
          </div>

          <div className="lg:border-r lg:border-white/15 lg:px-6">
            <FooterLinkList
              title={data.importantLinksTitle}
              links={data.importantLinks}
            />
          </div>

          <div className="lg:pl-2">
            <h3 className="text-sm font-semibold text-white">{data.followUsTitle}</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {data.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10"
                  aria-label={social.label}
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </div>
            <div
              className="mt-4 overflow-hidden rounded-lg border border-white/20"
            >
              <iframe
                src={data.locationMap.embedSrc}
                title={data.locationMap.title}
                className="h-28 w-full border-0 sm:h-32"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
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
