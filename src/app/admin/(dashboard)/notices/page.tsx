import type { CollegeBrandingRecord } from "@/lib/api/college-branding";
import type { HomepageSectionsRecord } from "@/lib/api/homepage-sections";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { NoticesUpdateView } from "@/modules/website-admin/notices-update-view";

export default async function CollegeWebsiteNoticesPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let branding: CollegeBrandingRecord | null;
  let sections: HomepageSectionsRecord | null;
  try {
    [branding, sections] = await Promise.all([
      adminTenantJson<CollegeBrandingRecord | null>(shell.tenant.id, "branding"),
      adminTenantJson<HomepageSectionsRecord>(shell.tenant.id, "homepage-sections"),
    ]);
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return (
    <NoticesUpdateView tenantId={shell.college.id} branding={branding} sections={sections} />
  );
}
