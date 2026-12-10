"use client";

import type { CollegeBrandingRecord } from "@/lib/api/college-branding";
import type { HomepageSectionsRecord } from "@/lib/api/homepage-sections";
import { importantLinksV1Data } from "@/data/v1/important-links";
import type { ImportantLinksV1Data } from "@/data/v1/types";
import type { NoticeUpdatesInput } from "@/shared/validation/homepage-sections.validation";

import { AnnouncementBarSection } from "./announcement-bar-section";
import { ImportantLinksSection } from "./important-links-section";
import { NoticeUpdatesSection } from "./notice-updates-section";

const emptyNoticeUpdates: NoticeUpdatesInput = {
  sectionTitle: "Notice Update",
  viewAllLabel: "View All",
  viewAllHref: "/notices",
  items: [],
};

type NoticesUpdateViewProps = {
  tenantId: string;
  branding: CollegeBrandingRecord | null;
  sections: HomepageSectionsRecord | null;
};

export function NoticesUpdateView({ tenantId, branding, sections }: NoticesUpdateViewProps) {
  const noticeInitial = sections?.noticeUpdates ?? emptyNoticeUpdates;
  const linksInitial: ImportantLinksV1Data = sections?.importantLinks ?? importantLinksV1Data;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">Notice &amp; Update</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          Manage the announcement bar, homepage notices, and important links for this college site.
          Notices saved here appear on the homepage panel and the public notice board at{" "}
          <span className="font-medium text-slate-700">/notices</span>.
        </p>
      </div>

      <AnnouncementBarSection tenantId={tenantId} initial={branding} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <NoticeUpdatesSection tenantId={tenantId} initial={noticeInitial} />
        <ImportantLinksSection initial={linksInitial} />
      </div>
    </div>
  );
}
