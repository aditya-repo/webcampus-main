"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import type { CampusGalleryPageV1Data } from "@/data/v1/types";

type CampusGalleryPageV1Props = {
  data: CampusGalleryPageV1Data;
};

export function CampusGalleryPageV1({ data }: CampusGalleryPageV1Props) {
  const tabs = data.tabs;
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? "");

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId],
  );

  const images = activeTab?.images ?? [];

  return (
    <article className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {tabs.length > 1 ? (
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === activeTab?.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                tab.id === activeTab?.id
                  ? "bg-[var(--college-primary)] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      {images.length === 0 ? (
        <p className="text-sm text-slate-500">No gallery images in this category yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {images.map((image) => {
            const caption = image.caption?.trim();
            return (
              <li
                key={image.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  <Image
                    src={image.imageSrc}
                    alt={image.imageAlt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  />
                </div>
                {caption ? (
                  <p className="border-t border-slate-100 px-2 py-1.5 text-[11px] text-slate-600">
                    {caption}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
