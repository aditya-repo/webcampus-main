import { apiGet, apiPatch } from "./http";
import type {
  FooterLinksInput,
  ImportantLinksInput,
  NoticeUpdatesInput,
} from "@/shared/validation/homepage-sections.validation";

export type HomepageSectionsRecord = {
  noticeUpdates: NoticeUpdatesInput | null;
  importantLinks: ImportantLinksInput | null;
  footerLinks: FooterLinksInput | null;
};

export function getHomepageSections() {
  return apiGet<HomepageSectionsRecord>("/api/college/homepage-sections");
}

export function patchHomepageSections(payload: {
  noticeUpdates?: NoticeUpdatesInput;
  importantLinks?: ImportantLinksInput;
  footerLinks?: FooterLinksInput;
}) {
  return apiPatch<HomepageSectionsRecord>("/api/college/homepage-sections", payload);
}
