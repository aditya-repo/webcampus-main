import type { NoticeUpdatesV1Data } from "@/data/v1/types";

import { NoticeBoardRelativeTime } from "@/components/widgets/v1/notice-board/NoticeBoardRelativeTime";

/** Hard cap on notices shown in the widget; list scrolls within this viewport. */
const MAX_NOTICE_COUNT = 5;
const NOTICE_ROW_HEIGHT_REM = 4.25;
const NOTICE_ROW_GAP_REM = 1;
const noticeListMaxHeight = `calc(${MAX_NOTICE_COUNT} * ${NOTICE_ROW_HEIGHT_REM}rem + ${MAX_NOTICE_COUNT - 1} * ${NOTICE_ROW_GAP_REM}rem)`;

type NoticeUpdatesV1Props = {
  data: NoticeUpdatesV1Data;
};

function parseNoticeDate(isoDate: string) {
  const date = new Date(isoDate);
  return {
    day: date.getUTCDate().toString().padStart(2, "0"),
    monthYear: date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  };
}

export function NoticeUpdatesV1({ data }: NoticeUpdatesV1Props) {
  const notices = data.items.slice(0, MAX_NOTICE_COUNT);

  return (
    <section
      className="cw-card flex h-full flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      aria-labelledby="notice-updates-v1-title"
    >
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2
          id="notice-updates-v1-title"
          className="cw-card-title text-base font-semibold text-[var(--college-primary)]"
        >
          {data.sectionTitle}
        </h2>
        <a
          href={data.viewAllHref}
          className="text-xs font-medium text-slate-600 hover:text-[var(--college-primary)]"
        >
          {data.viewAllLabel} →
        </a>
      </div>
      <ul
        className="flex flex-col gap-4 overflow-y-auto pr-1 [-ms-overflow-style:auto] [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent"
        style={{ maxHeight: noticeListMaxHeight }}
        aria-label={`${data.sectionTitle}, up to ${MAX_NOTICE_COUNT} notices`}
      >
        {notices.map((item) => {
          const { day, monthYear } = parseNoticeDate(item.date);
          return (
            <li key={item.id}>
              <a href={item.href} className="group flex gap-4">
                <div className="shrink-0 text-center">
                  <p className="text-2xl font-bold leading-none text-[var(--college-primary)]">
                    {day}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{monthYear}</p>
                </div>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium text-slate-800 group-hover:text-[var(--college-primary)] group-hover:underline">
                    {item.title}
                    {item.isNew ? (
                      <span className="ml-2 inline-flex rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                        New
                      </span>
                    ) : null}
                  </p>
                  <NoticeBoardRelativeTime publishedAt={item.publishedAt} />
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
