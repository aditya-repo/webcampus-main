import { apiGet, apiPatch } from "./http";

export type SiteMediaAssignment = {
  mediaId: string | null;
  fileName: string | null;
  url: string | null;
  readUrl: string | null;
  byteSize: number | null;
  updatedAt: string | null;
};

export type GalleryItemRecord = {
  id: string;
  mediaId: string;
  caption: string | null;
  featured: boolean;
  fileName: string | null;
  url: string | null;
  readUrl: string | null;
};

export type GalleryTabRecord = {
  id: string;
  label: string;
  items: GalleryItemRecord[];
};

export type SiteMediaRecord = {
  logo: SiteMediaAssignment;
  favicon: SiteMediaAssignment;
  principal: SiteMediaAssignment;
  collegeImage: SiteMediaAssignment;
  carousel: SiteMediaAssignment[];
  gallery: { tabs: GalleryTabRecord[] };
};

export function getSiteMedia() {
  return apiGet<SiteMediaRecord>("/api/college/site-media");
}

export function patchSiteMedia(payload: {
  logoMediaId?: string | null;
  faviconMediaId?: string | null;
  principalMediaId?: string | null;
  collegeImageMediaId?: string | null;
  carouselMediaIds?: string[];
  galleryTabs?: Array<{
    id: string;
    label: string;
    items: Array<{ id: string; mediaId: string; caption?: string | null; featured?: boolean }>;
  }>;
}) {
  return apiPatch<SiteMediaRecord>("/api/college/site-media", payload);
}
