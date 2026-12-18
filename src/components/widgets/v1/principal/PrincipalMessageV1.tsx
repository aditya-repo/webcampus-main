import { ArrowRight, Quote, UserRound } from "lucide-react";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import type { PrincipalMessageV1Data } from "@/data/v1/types";

type PrincipalV1Props = {
  data: PrincipalMessageV1Data;
};

/** The principal's portrait, captioned with name and designation. */
export function PrincipalPhotoV1({ data }: PrincipalV1Props) {
  const caption = [data.name, data.designation].filter(Boolean);
  return (
    <figure className="cw-card cw-media relative flex h-full min-h-[320px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200 shadow-sm">
      {data.photoUrl ? (
        <SkeletonImage
          src={data.photoUrl}
          alt={data.name ? `${data.name}, ${data.designation}` : data.designation}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 1024px) 31vw, 100vw"
          className="object-cover object-top"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center text-[var(--college-primary)]/35">
          <UserRound className="h-20 w-20" strokeWidth={1} aria-hidden />
        </div>
      )}
      {caption.length > 0 ? (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-4 pt-12 pb-4 text-white">
          {data.name ? <p className="text-base leading-snug font-semibold">{data.name}</p> : null}
          {data.designation ? (
            <p className="mt-0.5 text-sm text-white/85">{data.designation}</p>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** The principal's message, cut to its opening lines, with a link to the full text. */
export function PrincipalMessageCardV1({ data }: PrincipalV1Props) {
  return (
    <section
      className="cw-card flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      aria-labelledby="principal-message-v1-title"
    >
      <h2
        id="principal-message-v1-title"
        className="cw-card-title mb-3 border-b border-slate-100 pb-2 text-base font-semibold text-[var(--college-primary)]"
      >
        {data.sectionTitle}
      </h2>
      <div className="relative flex-1">
        <Quote
          className="absolute -top-1 left-0 h-7 w-7 text-[var(--college-primary)]/15"
          strokeWidth={1.5}
          fill="currentColor"
          aria-hidden
        />
        <p className="line-clamp-[11] pt-5 text-sm leading-relaxed whitespace-pre-line text-slate-600">
          {data.message}
        </p>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="min-w-0">
          {data.name ? (
            <p className="truncate text-sm font-semibold text-slate-900">{data.name}</p>
          ) : null}
          {data.designation ? (
            <p className="truncate text-xs text-slate-500">{data.designation}</p>
          ) : null}
        </div>
        {data.readMoreHref ? (
          <a
            href={data.readMoreHref}
            className="cw-btn inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[var(--college-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--college-primary-hover)]"
          >
            Read more
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </section>
  );
}
