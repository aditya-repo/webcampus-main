import type { AboutIitV1Data } from "@/data/v1/types";

type AboutIitV1Props = {
  data: AboutIitV1Data;
};

export function AboutIitV1({ data }: AboutIitV1Props) {
  return (
    <div className="flex h-full flex-col justify-center">
      <h2 className="font-serif text-2xl font-bold text-[#002147] sm:text-[1.65rem]">
        <span className="inline-block border-b-2 border-[#e67e22] pb-1">
          {data.titleLead}
        </span>{" "}
        {data.titleRest}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {data.body}
      </p>
      <a
        href={data.ctaHref}
        className="mt-6 inline-flex w-fit items-center gap-2 rounded-md bg-[#002147] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#001a38]"
      >
        {data.ctaLabel}
        <span aria-hidden>→</span>
      </a>
    </div>
  );
}
