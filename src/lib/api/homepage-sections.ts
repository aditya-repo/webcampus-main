import { apiGet, apiPatch } from "./http";
import type {
  CourseItemInput,
  CoursesInput,
  LeaderItemInput,
  LeadershipInput,
  PrincipalMessageInput,
  FooterLinksInput,
  ImportantLinksInput,
  NoticeUpdatesInput,
} from "@/shared/validation/homepage-sections.validation";

/** A course as the API returns it: the saved fields plus its image URL. */
export type CourseRecord = CourseItemInput & { imageUrl: string | null };
export type CoursesRecord = Omit<CoursesInput, "items"> & { items: CourseRecord[] };

/** A leader as the API returns them: the saved fields plus the photo URL. */
export type LeaderRecord = LeaderItemInput & { photoUrl: string | null };
export type LeadershipRecord = Omit<LeadershipInput, "items"> & { items: LeaderRecord[] };

export type HomepageSectionsRecord = {
  noticeUpdates: NoticeUpdatesInput | null;
  importantLinks: ImportantLinksInput | null;
  footerLinks: FooterLinksInput | null;
  courses?: CoursesRecord | null;
  leadership?: LeadershipRecord | null;
  principalMessage?: PrincipalMessageInput | null;
};

export function getHomepageSections() {
  return apiGet<HomepageSectionsRecord>("/api/college/homepage-sections");
}

export function patchHomepageSections(payload: {
  noticeUpdates?: NoticeUpdatesInput;
  importantLinks?: ImportantLinksInput;
  footerLinks?: FooterLinksInput;
  courses?: CoursesInput;
  leadership?: LeadershipInput;
  principalMessage?: PrincipalMessageInput;
}) {
  return apiPatch<HomepageSectionsRecord>("/api/college/homepage-sections", payload);
}
