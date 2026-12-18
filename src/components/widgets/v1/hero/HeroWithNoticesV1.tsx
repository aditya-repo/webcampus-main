import { ArrowRight, Bell, CalendarDays } from "lucide-react";

import { CarouselV1 } from "@/components/widgets/v1/carousel/CarouselV1";
import type { CarouselV1Data, NoticeUpdatesV1Data } from "@/data/v1/types";

/** Notices listed in the panel; the rest are one click away on the notice board. */
const MAX_NOTICES = 8;

type HeroWithNoticesV1Props = {
  carousel: CarouselV1Data;
  notices: NoticeUpdatesV1Data;
};

function formatNoticeDate(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * "Carousel + notices" homepage hero: the image carousel on the left and a
 * Latest Notices panel on the right. Chosen under Branding & Theme.
 */
export function HeroWithNoticesV1({ carousel, notices }: HeroWithNoticesV1Props) {
  const hasSlides = carousel.slides.length > 0;

  return (
    <section className="bg-[var(--college-bg)] px-3 py-3 sm:px-4 sm:py-4" aria-label="Highlights and latest notices">
      <div
        // minmax(0, …) on every column: one-line (truncated) notice titles must
        // not widen the column past the screen on phones.
        className={`mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)] gap-3 sm:gap-4 ${
          hasSlides ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : ""
        }`}
      >
        {hasSlides ? <CarouselV1 data={carousel} variant="framed" /> : null}
        <LatestNoticesPanel data={notices} />
      </div>
    </section>
  );
}

function LatestNoticesPanel({ data }: { data: NoticeUpdatesV1Data }) {
  const items = data.items.slice(0, MAX_NOTICES);

  return (
    // On large screens the panel takes the carousel's height and its list scrolls.
    <div className="relative min-h-[320px]">
      <section
        className="cw-card flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:absolute lg:inset-0"
        aria-labelledby="hero-notices-title"
      >
        <header className="flex items-center justify-between gap-3 bg-[var(--college-primary)] px-4 py-3.5 text-white sm:px-5">
          <h2 id="hero-notices-title" className="flex min-w-0 items-center gap-2.5 text-lg font-semibold">
            <Bell className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">{data.sectionTitle}</span>
          </h2>
          <span className="shrink-0 text-[11px] font-medium tracking-[0.14em] text-white/80 uppercase">
            Stay updated
          </span>
        </header>

        {items.length > 0 ? (
          <ul className="flex max-h-[360px] min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3 sm:p-4 lg:max-h-none [scrollbar-width:thin]">
            {items.map((item) => {
              const date = formatNoticeDate(item.date);
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="group flex items-center gap-3 rounded-lg border border-slate-200 border-l-4 border-l-[var(--college-primary)] bg-white px-3 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50"
                  >
                    <Bell
                      className="h-4 w-4 shrink-0 text-[var(--college-primary)]"
                      strokeWidth={2}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800 group-hover:text-[var(--college-primary)]">
                        {item.title}
                      </span>
                      {item.isNew ? (
                        <span className="mt-1 inline-flex rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
                          New
                        </span>
                      ) : null}
                    </span>
                    {date ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs text-slate-500">
                        <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                        {date}
                      </span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="flex flex-1 items-center justify-center px-4 py-10 text-sm text-slate-500">
            No notices yet.
          </p>
        )}

        <footer className="border-t border-slate-100 px-4 py-3.5">
          <a
            href={data.viewAllHref}
            className="cw-btn cw-btn-outline mx-auto flex w-fit items-center gap-2 rounded-full border border-[var(--college-primary)] px-6 py-2 text-sm font-medium text-[var(--college-primary)] transition-colors hover:bg-[var(--college-primary)] hover:text-white"
          >
            {data.viewAllLabel}
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden />
          </a>
        </footer>
      </section>
    </div>
  );
}
