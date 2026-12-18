"use client";

import { ChevronLeft, ChevronRight, Clock, GraduationCap } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import type { CourseV1, CoursesV1Data } from "@/data/v1/types";

/** Movement before a mouse press counts as a drag rather than a click. */
const DRAG_START_PX = 5;

/**
 * Cards visible at once: 1.2 on phones up to 3.6 on desktops. The section sits
 * in the same max-w-7xl container as the rest of the homepage, so wider screens
 * keep 3.6 rather than squeezing more cards in. The fraction leaves part of the
 * next card showing, so the row reads as swipeable.
 */
const TRACK_COLUMNS =
  "[--cards:1.2] sm:[--cards:2.2] md:[--cards:3.2] lg:[--cards:3.6] " +
  "auto-cols-[calc((100%_-_(var(--cards)_-_1)_*_var(--gap))_/_var(--cards))]";

type CoursesV1Props = {
  data: CoursesV1Data;
};

export function CoursesV1({ data }: CoursesV1Props) {
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; startScroll: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: true });

  const updateEdges = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    setEdges({ start: element.scrollLeft <= 2, end: element.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    updateEdges();
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    return () => observer.disconnect();
  }, [updateEdges, data.items.length]);

  function scrollByCards(direction: -1 | 1) {
    const element = track.current;
    const card = element?.querySelector("li");
    if (!element || !card) return;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  }

  // Touch and pen scroll natively (with snapping); the mouse drags the row by hand.
  function onPointerDown(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || !track.current) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: track.current.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    const element = track.current;
    if (!current || !element || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    if (!current.moved) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      current.moved = true;
      setDragging(true);
      element.setPointerCapture(event.pointerId);
    }
    element.scrollLeft = current.startScroll - dx;
  }

  function onPointerUp(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) return;
    // Snapping comes back on with the next render and settles on the nearest card.
    setDragging(false);
    // A drag is not a click on the card under the mouse.
    const swallow = (click: MouseEvent) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
  }

  if (data.items.length === 0) return null;

  return (
    <section className="bg-white py-12 sm:py-14" aria-labelledby="courses-v1-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          {data.eyebrow ? (
            <p className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.16em] text-[var(--college-primary)] uppercase">
              <GraduationCap className="h-4 w-4" strokeWidth={2} aria-hidden />
              {data.eyebrow}
            </p>
          ) : null}
          <h2
            id="courses-v1-title"
            className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl"
          >
            {data.sectionTitle}
          </h2>
          {data.subtitle ? <p className="mt-3 text-base text-slate-500">{data.subtitle}</p> : null}
        </div>

        <div className="relative mt-8 sm:mt-10">
          <ul
            ref={track}
            onScroll={updateEdges}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDragStart={(event) => event.preventDefault()}
            className={`grid grid-flow-col gap-[var(--gap)] overflow-x-auto overscroll-x-contain scroll-smooth pt-1 pb-4 [--gap:1rem] sm:[--gap:1.25rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${TRACK_COLUMNS} ${
              dragging ? "cursor-grabbing snap-none select-none [scroll-behavior:auto]" : "snap-x snap-mandatory md:cursor-grab"
            }`}
            aria-label={data.sectionTitle}
          >
            {data.items.map((course, index) => (
              <li key={course.id} className="snap-start">
                <CourseCard course={course} priority={index < 2} />
              </li>
            ))}
          </ul>

          {!edges.start ? (
            <ArrowButton direction="previous" onClick={() => scrollByCards(-1)} />
          ) : null}
          {!edges.end ? <ArrowButton direction="next" onClick={() => scrollByCards(1)} /> : null}
        </div>
      </div>
    </section>
  );
}

function ArrowButton({ direction, onClick }: { direction: "previous" | "next"; onClick: () => void }) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "previous" ? "Previous courses" : "Next courses"}
      className={`absolute top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-[var(--college-primary)] shadow-md transition-colors hover:bg-[var(--college-primary)] hover:text-white md:flex ${
        direction === "previous" ? "-left-3 lg:-left-5" : "-right-3 lg:-right-5"
      }`}
    >
      <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
    </button>
  );
}

function CourseCard({ course, priority }: { course: CourseV1; priority: boolean }) {
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {course.imageUrl ? (
          <SkeletonImage
            src={course.imageUrl}
            alt=""
            fill
            draggable={false}
            preload={priority}
            sizes="(min-width: 1280px) 340px, (min-width: 1024px) 28vw, (min-width: 768px) 31vw, (min-width: 640px) 45vw, 82vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--college-primary)]/40">
            <GraduationCap className="h-14 w-14" strokeWidth={1.25} aria-hidden />
          </div>
        )}
      </div>
      <h3 className="flex flex-1 items-center justify-center px-4 py-4 text-center text-base font-semibold leading-snug text-[var(--college-primary)]">
        {course.title}
      </h3>
      {course.duration ? (
        <p className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <Clock className="h-4 w-4 shrink-0 text-[var(--college-primary)]" strokeWidth={2} aria-hidden />
          <span>
            Duration : <span className="font-medium text-slate-700">{course.duration}</span>
          </span>
        </p>
      ) : null}
    </>
  );

  const cardClass =
    "group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none";

  if (!course.href) return <article className={cardClass}>{body}</article>;

  const external = /^https?:\/\//i.test(course.href);
  return (
    <a
      href={course.href}
      draggable={false}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`${cardClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--college-primary)]`}
    >
      {body}
    </a>
  );
}
