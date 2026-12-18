import type { HomepageSectionsRecord } from "@/lib/api/homepage-sections";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { DEFAULT_LEADERSHIP, LeadershipView } from "@/modules/website-admin/leadership-view";

export default async function CollegeWebsiteLeadershipPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let sections: HomepageSectionsRecord;
  try {
    sections = await adminTenantJson<HomepageSectionsRecord>(shell.tenant.id, "homepage-sections");
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return <LeadershipView tenantId={shell.college.id} initial={sections.leadership ?? DEFAULT_LEADERSHIP} />;
}
