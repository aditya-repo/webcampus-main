"use client";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { CarouselV1Data } from "@/data/v1/types";

/** A drag this far (px), or a quick flick, changes the slide. */
const SWIPE_DISTANCE_PX = 50;
const FLICK_SPEED_PX_PER_MS = 0.4;
/** Movement before a press counts as a drag rather than a tap. */
const DRAG_START_PX = 6;

type CarouselV1Props = {
  data: CarouselV1Data;
  /** "framed" fills a rounded box beside other content (Carousel + notices layout). */
  variant?: "full-width" | "framed";
};

export function CarouselV1({ data, variant = "full-width" }: CarouselV1Props) {
  const framed = variant === "framed";
  const [activeIndex, setActiveIndex] = useState(0);
  // Pixels the track follows the finger or mouse; null when not dragging.
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  // Bumped on every manual change so auto-advance waits a full interval again.
  const [interaction, setInteraction] = useState(0);
  const drag = useRef<{ pointerId: number; startX: number; startY: number; startTime: number; active: boolean } | null>(null);
  const slideCount = data.slides.length;
  const dragging = dragOffset !== null;

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setActiveIndex((index + slideCount) % slideCount);
      setInteraction((value) => value + 1);
    },
    [slideCount],
  );

  useEffect(() => {
    if (slideCount <= 1 || dragging) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, data.autoAdvanceMs);
    return () => window.clearInterval(timer);
  }, [data.autoAdvanceMs, slideCount, dragging, interaction]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (slideCount <= 1 || (event.pointerType === "mouse" && event.button !== 0)) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      active: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.active) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      // Mostly vertical: let the page scroll instead.
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      current.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDragOffset(dx);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.active) return;
    const dx = event.clientX - current.startX;
    const speed = Math.abs(dx) / Math.max(1, event.timeStamp - current.startTime);
    setDragOffset(null);
    if (cancelled) return;
    if (Math.abs(dx) >= SWIPE_DISTANCE_PX || speed >= FLICK_SPEED_PX_PER_MS) {
      goTo(activeIndex + (dx < 0 ? 1 : -1));
    }
  }

  if (slideCount === 0) return null;

  const slide = data.slides[activeIndex];

  return (
    <section
      className={
        framed
          ? "cw-card cw-media relative h-full min-h-[240px] overflow-hidden rounded-xl bg-slate-900 text-white shadow-sm sm:min-h-[380px] lg:min-h-[460px]"
          : "relative min-h-[250px] overflow-hidden bg-slate-900 text-white sm:min-h-[420px] lg:min-h-[500px]"
      }
      aria-roledescription="carousel"
      aria-label="Featured highlights"
    >
      <div
        className={`absolute inset-0 flex touch-pan-y select-none ${
          slideCount > 1 ? "cursor-grab active:cursor-grabbing" : ""
        } ${
          dragOffset === null
            ? "transition-transform duration-700 ease-in-out motion-reduce:transition-none"
            : ""
        }`}
        style={{
          transform:
            dragOffset === null
              ? `translateX(-${activeIndex * 100}%)`
              : `translateX(calc(-${activeIndex * 100}% + ${dragOffset}px))`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
        onDragStart={(event) => event.preventDefault()}
      >
        {data.slides.map((item, index) => (
          <div key={item.id} className="relative h-full w-full shrink-0">
            <SkeletonImage
              src={item.imageSrc}
              alt={item.imageAlt}
              fill
              className="object-cover object-center"
              preload={index === 0}
              sizes={framed ? "(min-width: 1024px) 66vw, 100vw" : "100vw"}
              draggable={false}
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
