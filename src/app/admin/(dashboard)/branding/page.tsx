import type { CollegeBrandingRecord } from "@/lib/api/college-branding";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { BrandingThemeView } from "@/modules/colleges/branding-theme-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function CollegeWebsiteBrandingPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let branding: CollegeBrandingRecord | null;
  try {
    branding = await adminTenantJson<CollegeBrandingRecord | null>(shell.tenant.id, "branding");
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return <BrandingThemeView college={shell.college} initial={branding} />;
}
