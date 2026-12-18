"use client";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import { useEffect, useMemo, useState } from "react";
import type { CampusGalleryV1Data, GalleryImageV1 } from "@/data/v1/types";

import { cn } from "@/lib/cn";

type CampusGalleryV1Props = {
  data: CampusGalleryV1Data;
};

function chunkImages(images: GalleryImageV1[], size: number) {
  const pages: GalleryImageV1[][] = [];
  for (let i = 0; i < images.length; i += size) {
    pages.push(images.slice(i, i + size));
  }
  return pages;
}

function useGalleryCardsPerPage(maxPerPage: number) {
  const cap = Math.max(1, Math.min(maxPerPage, 5));
  const [cardsPerPage, setCardsPerPage] = useState(cap);

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      if (width >= 1024) setCardsPerPage(cap);
      else if (width >= 768) setCardsPerPage(Math.min(3, cap));
      else if (width >= 640) setCardsPerPage(Math.min(2, cap));
      else setCardsPerPage(1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [cap]);

  return cardsPerPage;
}

function galleryGridColsClass(cardsPerPage: number) {
  if (cardsPerPage <= 1) return "grid-cols-1";
  if (cardsPerPage === 2) return "grid-cols-2";
  if (cardsPerPage === 3) return "grid-cols-3";
  return "grid-cols-5";
}

function GalleryCard({ image }: { image: GalleryImageV1 }) {
  const caption = image.caption?.trim();

  return (
    <article className="cw-card min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-slate-100">
        <SkeletonImage
          src={image.imageSrc}
          alt={image.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 33vw, 20vw"
        />
        {caption ? (
          <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 text-[12px] font-medium text-white">
            {caption}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function CampusGalleryV1({ data }: CampusGalleryV1Props) {
  return <CampusGalleryV1Inner data={data} />;
}

function CampusGalleryV1Inner({ data }: CampusGalleryV1Props) {
  const maxPerPage = data.imagesPerPage > 0 ? data.imagesPerPage : 5;
  const cardsPerPage = useGalleryCardsPerPage(maxPerPage);
  const activeImages = data.images;
  const gridColsClass = galleryGridColsClass(cardsPerPage);

  const pages = useMemo(
    () => chunkImages(activeImages, cardsPerPage),
    [activeImages, cardsPerPage],
  );
  const pageCount = pages.length;
  // The page chosen, and the layout it was chosen for: when the cards per page
  // or the number of images change, the gallery starts again at page 1.
  const layoutKey = `${cardsPerPage}:${activeImages.length}`;
  const [chosen, setChosen] = useState({ layoutKey, index: 0 });
  const pageIndex =
    chosen.layoutKey === layoutKey ? Math.min(chosen.index, Math.max(0, pageCount - 1)) : 0;

  const goTo = (index: number) => {
    if (pageCount === 0) return;
    setChosen({ layoutKey, index: (index + pageCount) % pageCount });
  };

  if (pageCount === 0) return null;

  return (
    <section
      id="campus-gallery"
      className="bg-white py-10"
      aria-labelledby="campus-gallery-v1-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="campus-gallery-v1-title"
            className="cw-title font-serif text-2xl font-semibold text-[var(--college-primary)] sm:text-3xl"
          >
            {data.sectionTitle}
          </h2>
          <a
            href={data.viewAllHref}
            className="text-sm font-medium text-slate-600 hover:text-[var(--college-primary)]"
          >
            {data.viewAllLabel} →
          </a>
        </div>

        <div className="relative">
          {pageCount > 1 ? (
            <>
              <button
                type="button"
                onClick={() => goTo(pageIndex - 1)}
                className="absolute -left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-[var(--college-primary)] shadow-md transition-colors hover:bg-slate-50 sm:-left-5"
                aria-label="Previous gallery slide"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => goTo(pageIndex + 1)}
                className="absolute -right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-[var(--college-primary)] shadow-md transition-colors hover:bg-slate-50 sm:-right-5"
                aria-label="Next gallery slide"
              >
                ›
              </button>
            </>
          ) : null}

          <div className="overflow-hidden" aria-live="polite">
            <div
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${pageIndex * 100}%)` }}
            >
              {pages.map((page, pageKey) => (
                <div
                  key={pageKey}
                  className={cn(
                    "grid w-full shrink-0 gap-3 px-0.5 sm:gap-4",
                    gridColsClass,
                  )}
                >
                  {page.map((image) => (
                    <GalleryCard key={image.id} image={image} />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {pageCount > 1 ? (
            <div className="mt-6 flex justify-center gap-2">
              {pages.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => goTo(index)}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    index === pageIndex
                      ? "bg-[var(--college-primary)]"
                      : "bg-slate-300 hover:bg-slate-400"
                  }`}
                  aria-label={`Gallery slide ${index + 1}`}
                  aria-current={index === pageIndex}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
