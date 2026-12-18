import type { AboutIitV1Data } from "@/data/v1/types";

type AboutIitV1Props = {
  data: AboutIitV1Data;
};

export function AboutIitV1({ data }: AboutIitV1Props) {
  return (
    <div className="flex h-full flex-col justify-center">
      <h2 className="cw-title font-serif text-2xl font-bold text-[var(--college-primary)] sm:text-[1.65rem]">
        <span className="cw-title-mark inline-block border-b-2 border-[var(--college-accent)] pb-1">
          {data.titleLead}
        </span>{" "}
        {data.titleRest}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {data.body}
      </p>
      <a
        href={data.ctaHref}
        className="cw-btn mt-6 inline-flex w-fit items-center gap-2 rounded-md bg-[var(--college-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--college-primary-hover)]"
      >
        {data.ctaLabel}
        <span aria-hidden>→</span>
      </a>
    </div>
  );
}
