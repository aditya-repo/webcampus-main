import type { NoticeUpdatesV1Data } from "@/data/v1/types";

import { NoticeBoardRelativeTime } from "./NoticeBoardRelativeTime";

type NoticeBoardV1Props = {
  data: NoticeUpdatesV1Data;
};

const noticeBoardScrollClassName =
  "mt-8 max-h-[min(70vh,640px)] overflow-y-auto rounded-xl border border-slate-200 bg-white pr-1 [-ms-overflow-style:auto] [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent";

function formatDisplayDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function NoticeBoardV1({ data }: NoticeBoardV1Props) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--college-primary)] sm:text-4xl">
          {data.sectionTitle}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Official notices from the institution and the WebCampus platform, newest first.
        </p>
      </header>

      {data.items.length === 0 ? (
        <p className="mt-8 text-sm text-slate-500">No notices have been published yet.</p>
      ) : (
        <div className={noticeBoardScrollClassName}>
          <ul className="divide-y divide-slate-200">
            {data.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
              >
                <div className="flex shrink-0 items-center gap-3 sm:w-44">
                  {item.adNo ? (
                    <span className="rounded bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-700">
                      {item.adNo}
                    </span>
                  ) : null}
                  <time className="text-sm text-slate-500" dateTime={item.date}>
                    {formatDisplayDate(item.date)}
                  </time>
                </div>
                <a
                  href={item.href}
                  className="min-w-0 flex-1 text-[15px] font-medium text-slate-800 hover:text-[var(--college-primary)] hover:underline"
                >
                  {item.title}
                  {item.isNew ? (
                    <span className="ml-2 inline-flex rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      New
                    </span>
                  ) : null}
                  {item.scope === "platform" ? (
                    <span className="ml-2 inline-flex rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
                      Platform
                    </span>
                  ) : null}
                </a>
                <NoticeBoardRelativeTime publishedAt={item.publishedAt} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
