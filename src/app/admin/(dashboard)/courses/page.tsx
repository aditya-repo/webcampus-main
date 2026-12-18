import type { HomepageSectionsRecord } from "@/lib/api/homepage-sections";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { CoursesView, DEFAULT_COURSES } from "@/modules/website-admin/courses-view";

export default async function CollegeWebsiteCoursesPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let sections: HomepageSectionsRecord;
  try {
    sections = await adminTenantJson<HomepageSectionsRecord>(shell.tenant.id, "homepage-sections");
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return <CoursesView tenantId={shell.college.id} initial={sections.courses ?? DEFAULT_COURSES} />;
}
