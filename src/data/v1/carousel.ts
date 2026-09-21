import { v1Media } from "./media";
import type { CarouselV1Data } from "./types";

export const carouselV1Data: CarouselV1Data = {
  autoAdvanceMs: 8000,
  slides: [
    {
      id: "slide-1",
      headline: "Knowledge Builds Better Societies",
      subheadline: "Research | Innovation | Impact",
      imageSrc: v1Media.aboutCollegeImage,
      imageAlt: "SP Verma College campus",
      ctaLabel: "Discover SP Verma College",
      ctaHref: "#discover",
    },
    {
      id: "slide-2",
      headline: "Advancing Science and Technology",
      subheadline: "Education | Discovery | Service",
      imageSrc: v1Media.galleryImages[0],
      imageAlt: "Campus panorama",
      ctaLabel: "Explore Research",
      ctaHref: "#research",
    },
  ],
};
