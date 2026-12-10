"use client";

import { useEffect, useState } from "react";

import { formatShortRelative } from "@/lib/format-short-relative";

type NoticeBoardRelativeTimeProps = {
  publishedAt?: string;
};

/** Shown on the public notice board only, for notices published within the last 24 hours. */
export function NoticeBoardRelativeTime({ publishedAt }: NoticeBoardRelativeTimeProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!publishedAt) return null;

  const relative = formatShortRelative(publishedAt, nowMs);
  if (!relative) return null;

  return (
    <span className="shrink-0 whitespace-nowrap text-[10px] text-slate-400 sm:text-[11px]">
      {relative}
    </span>
  );
}
