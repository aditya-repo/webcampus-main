/** Remote media URLs for Version 1 (campus / academic themes). */
const unsplash = (photoId: string, width = 900) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=80`;

export const v1Media = {
  /** About row — students on campus */
  aboutCollegeImage: unsplash(
    "photo-1523240795612-9a054b0db644",
    960,
  ),
  galleryImages: [
    unsplash("photo-1562774053-701939374585", 640),
    unsplash("photo-1524178232363-1fb2b075b655", 640),
    unsplash("photo-1476480862126-209bfaa8edc8", 640),
    unsplash("photo-1558618666-fcd25c85cd64", 640),
    unsplash("photo-1481627834876-b7833e8f5570", 640),
  ],
} as const;
