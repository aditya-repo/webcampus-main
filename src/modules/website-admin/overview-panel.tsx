"use client";

import type { CollegeContactRecord } from "@/lib/api/college-contacts";
import type { CollegeProfileRecord } from "@/lib/api/college-profiles";
import { CollegeOverviewTab } from "@/modules/colleges/college-overview-tab";
import type { CollegeDetail } from "@/modules/colleges/types";

type OverviewPanelProps = {
  college: CollegeDetail;
  profile: CollegeProfileRecord | null;
  contact: CollegeContactRecord | null;
};

export function OverviewPanel({ college, profile, contact }: OverviewPanelProps) {
  return (
    <CollegeOverviewTab
      college={college}
      profile={profile}
      contact={contact}
      onProfileSaved={() => {}}
      onContactSaved={() => {}}
    />
  );
}
