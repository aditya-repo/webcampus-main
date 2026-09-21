"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CampusGalleryV1Data, GalleryImageV1 } from "@/data/v1/types";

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

function useGalleryCardsPerPage() {
  const [cardsPerPage, setCardsPerPage] = useState(5);

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      if (width >= 1024) setCardsPerPage(5);
      else if (width >= 768) setCardsPerPage(3);
      else if (width >= 640) setCardsPerPage(2);
      else setCardsPerPage(1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return cardsPerPage;
}

function GalleryCard({ image }: { image: GalleryImageV1 }) {
  return (
    <article
      className="min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        <Image
          src={image.imageSrc}
          alt={image.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 33vw, 20vw"
        />
      </div>
    </article>
  );
}

export function CampusGalleryV1({ data }: CampusGalleryV1Props) {
  const cardsPerPage = useGalleryCardsPerPage();
  const pages = useMemo(
    () => chunkImages(data.images, cardsPerPage),
    [data.images, cardsPerPage],
  );
  const pageCount = pages.length;
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    setPageIndex(0);
  }, [cardsPerPage]);

  useEffect(() => {
    if (pageIndex >= pageCount) {
      setPageIndex(Math.max(0, pageCount - 1));
    }
  }, [pageCount, pageIndex]);

  const goTo = useCallback(
    (index: number) => {
      if (pageCount === 0) return;
      setPageIndex((index + pageCount) % pageCount);
    },
    [pageCount],
  );

  if (pageCount === 0) return null;

  return (
    <section
      id="campus-gallery"
      className="bg-white py-10"
      aria-labelledby="campus-gallery-v1-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2
            id="campus-gallery-v1-title"
            className="font-serif text-2xl font-semibold text-[#002147] sm:text-3xl"
          >
            {data.sectionTitle}
          </h2>
          <a
            href={data.viewAllHref}
            className="text-sm font-medium text-slate-600 hover:text-[#002147]"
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
                className="absolute -left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-[#002147] shadow-md transition-colors hover:bg-slate-50 sm:-left-5"
                aria-label="Previous gallery slide"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => goTo(pageIndex + 1)}
                className="absolute -right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-lg text-[#002147] shadow-md transition-colors hover:bg-slate-50 sm:-right-5"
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
                  className="flex w-full shrink-0 gap-3 px-0.5 sm:gap-4"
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
                  onClick={() => setPageIndex(index)}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    index === pageIndex
                      ? "bg-[#002147]"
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
