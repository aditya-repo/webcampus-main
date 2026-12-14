import Image from "next/image";

import { canOptimizeImage } from "@/lib/media/optimizable-image";

type CollegeLogoProps = {
  src: string;
  /** Displayed width and height in CSS pixels; the image is resized to fit (2x for sharp screens). */
  size: number;
  className?: string;
};

/**
 * The college's logo. Uploaded logos are often large PNGs (tens of KB) shown
 * at 56–64px, so they go through next/image to be resized and converted to
 * WebP. Logos on hosts next/image is not set up for are shown as they are.
 */
export function CollegeLogo({ src, size, className }: CollegeLogoProps) {
  if (!canOptimizeImage(src)) {
    // next/image would refuse this host, so the plain element is the fallback.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} className={className} />;
  }
  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      loading="eager"
      className={className}
    />
  );
}
