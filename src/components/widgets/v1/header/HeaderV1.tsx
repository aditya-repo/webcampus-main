import Image from "next/image";
import type { HeaderV1Data } from "@/data/v1/types";
import { collegeMark } from "@/lib/college-mark";

import { CollegeLogo } from "../CollegeLogo";

type HeaderV1Props = {
  data: HeaderV1Data;
};

export function HeaderV1({ data }: HeaderV1Props) {
  const { utilityBar } = data;

  return (
    <header className="border-b border-slate-200 bg-white text-slate-900">
      <div className="border-b border-slate-200 bg-slate-100 text-xs text-slate-700">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-0.5">
            <p>{utilityBar.governmentLineEn}</p>
            <p className="text-slate-600">{utilityBar.governmentLineHi}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-1" role="group" aria-label="Font size">
              <button
                type="button"
                className="rounded px-1.5 py-0.5 hover:bg-slate-200"
              >
                {utilityBar.accessibility.decrease}
              </button>
              <button
                type="button"
                className="rounded px-1.5 py-0.5 hover:bg-slate-200"
              >
                {utilityBar.accessibility.reset}
              </button>
              <button
                type="button"
                className="rounded px-1.5 py-0.5 hover:bg-slate-200"
              >
                {utilityBar.accessibility.increase}
              </button>
            </div>
            <button
              type="button"
              className="font-medium text-[var(--college-primary)] hover:underline"
            >
              {utilityBar.languageToggleLabel}
            </button>
            <nav aria-label="Utility links" className="flex flex-wrap gap-3">
              {utilityBar.quickLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-[var(--college-primary)] hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-4">
          {data.logoUrl ? (
            <CollegeLogo
              src={data.logoUrl}
              size={64}
              className="h-16 w-16 shrink-0 rounded-full bg-white object-contain"
            />
          ) : (
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[var(--college-primary)]"
              aria-hidden
            >
              {collegeMark(data.collegeNameEn)}
            </div>
          )}
          <div>
            <p className="text-lg font-semibold leading-tight text-[var(--college-primary)] sm:text-xl">
              {data.collegeNameEn}
            </p>
            <p className="mt-1 text-sm text-slate-700">{data.collegeNameHi}</p>
          </div>
        </div>

        <div className="hidden w-full max-w-lg md:flex md:justify-end">
          <Image
            src={data.accreditationBannerSrc}
            alt={data.accreditationBannerAlt}
            width={480}
            height={72}
            className="h-auto max-h-16 w-full max-w-md object-contain object-right"
          />
        </div>
      </div>
    </header>
  );
}
