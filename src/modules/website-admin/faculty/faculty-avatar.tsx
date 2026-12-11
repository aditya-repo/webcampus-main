"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

function hue(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) hash = name.charCodeAt(index) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
}

/** Round photo that falls back to initials when there is no photo or it fails to load. */
export function FacultyAvatar({
  name,
  photoUrl,
  size = "md",
}: {
  name: string;
  photoUrl: string | null;
  size?: "md" | "lg";
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const dimension = size === "lg" ? "h-16 w-16 text-[16px]" : "h-11 w-11 text-[12px]";

  if (photoUrl && failedUrl !== photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={name}
        loading="lazy"
        onError={() => setFailedUrl(photoUrl)}
        className={cn("shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover", dimension)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold text-white", dimension)}
      style={{ backgroundColor: `hsl(${hue(name)} 45% 45%)` }}
    >
      {initials(name)}
    </span>
  );
}
