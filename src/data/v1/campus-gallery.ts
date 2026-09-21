import { v1Media } from "./media";
import type { CampusGalleryV1Data, GalleryImageV1 } from "./types";

const galleryAlts = [
  "Academic building beside the campus lake",
  "Students in a lecture hall",
  "Tree-lined walkway on campus",
  "Sports field at dusk",
  "Campus building at night",
  "Research block exterior",
  "Laboratory session",
  "Central courtyard",
  "Outdoor cultural event",
  "Library reading room",
  "Hostel quadrangle",
  "Seminar auditorium",
  "Campus green belt",
  "Cricket ground",
  "Main gate illumination",
];

const galleryImages: GalleryImageV1[] = galleryAlts.map((alt, index) => {
  const src =
    v1Media.galleryImages[index % v1Media.galleryImages.length];
  return {
    id: `gallery-${index + 1}`,
    imageSrc: src,
    imageAlt: alt,
  };
});

export const campusGalleryV1Data: CampusGalleryV1Data = {
  sectionTitle: "Campus Gallery",
  viewAllLabel: "View All",
  viewAllHref: "#campus-gallery",
  imagesPerPage: 5,
  images: galleryImages,
};
