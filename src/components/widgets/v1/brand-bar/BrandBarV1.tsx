import Image from "next/image";
import type { BrandBarV1Data } from "@/data/v1/types";

type BrandBarV1Props = {
  data: BrandBarV1Data;
};

export function BrandBarV1({ data }: BrandBarV1Props) {
  if (data.bannerImageSrc) {
    return (
      <section
        className="border-y border-slate-200 bg-slate-50 py-5 sm:py-6"
        aria-label="Government and initiative partners"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Image
            src={data.bannerImageSrc}
            alt={data.bannerImageAlt}
            width={1280}
            height={100}
            className="mx-auto h-auto w-full max-w-6xl object-contain"
            sizes="(max-width: 1280px) 100vw, 1152px"
          />
        </div>
      </section>
    );
  }

  if (data.logos.length === 0) return null;

  return (
    <section
      className="border-y border-slate-200 bg-slate-50 py-5 sm:py-6"
      aria-label="Government and initiative partners"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 items-center gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-0">
          {data.logos.map((logo, index) => (
            <li
              key={logo.id}
              className={`flex justify-center px-2 ${
                index > 0 ? "lg:border-l lg:border-slate-300" : ""
              }`}
            >
              {logo.href ? (
                <a href={logo.href} className="block">
                  <Image
                    src={logo.imageSrc}
                    alt={logo.label}
                    width={200}
                    height={72}
                    className="h-12 w-auto object-contain sm:h-14"
                  />
                </a>
              ) : (
                <Image
                  src={logo.imageSrc}
                  alt={logo.label}
                  width={200}
                  height={72}
                  className="h-12 w-auto object-contain sm:h-14"
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
