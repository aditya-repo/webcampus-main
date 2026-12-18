"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import { cn } from "@/lib/cn";

/**
 * next/image with a shimmer behind it until the picture arrives. Images
 * load lazily (as the visitor scrolls near them) unless `preload` is set.
 * Use inside a positioned box when `fill` is set, as with next/image.
 */
export function SkeletonImage({ className, onLoad, onError, alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {loaded ? null : (
        <span
          aria-hidden
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 motion-reduce:animate-none"
        />
      )}
      <Image
        {...props}
        alt={alt}
        className={cn(
          "transition-opacity duration-500 motion-reduce:transition-none",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          // A broken image shows its alt text rather than shimmering for ever.
          setLoaded(true);
          onError?.(event);
        }}
      />
    </>
  );
}
