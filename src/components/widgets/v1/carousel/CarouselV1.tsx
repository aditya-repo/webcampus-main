"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { CarouselV1Data } from "@/data/v1/types";

type CarouselV1Props = {
  data: CarouselV1Data;
};

export function CarouselV1({ data }: CarouselV1Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slideCount = data.slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setActiveIndex((index + slideCount) % slideCount);
    },
    [slideCount],
  );

  useEffect(() => {
    if (slideCount <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, data.autoAdvanceMs);
    return () => window.clearInterval(timer);
  }, [data.autoAdvanceMs, slideCount]);

  if (slideCount === 0) return null;

  const slide = data.slides[activeIndex];

  return (
    <section
      className="relative min-h-[250px] overflow-hidden bg-slate-900 text-white sm:min-h-[420px] lg:min-h-[500px]"
      aria-roledescription="carousel"
      aria-label="Featured highlights"
    >
      <div
        className="absolute inset-0 flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {data.slides.map((item, index) => (
          <div key={item.id} className="relative h-full w-full shrink-0">
            <Image
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              className="object-cover object-center"
              priority={index === 0}
              sizes="100vw"
            />
          </div>
        ))}
      </div>
      <p className="sr-only">
        {slide.headline}. {slide.subheadline}
      </p>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {data.slides.map((s, index) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(index)}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${
              index === activeIndex ? "bg-white" : "bg-white/40 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === activeIndex}
          />
        ))}
      </div>

      {slideCount > 1 ? (
        <>
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-lg backdrop-blur-sm transition-colors hover:bg-white/40 sm:left-6"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-lg backdrop-blur-sm transition-colors hover:bg-white/40 sm:right-6"
            aria-label="Next slide"
          >
            ›
          </button>
        </>
      ) : null}
    </section>
  );
}
