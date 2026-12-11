import type { CollegeContactRecord } from "@/lib/api/college-contacts";
import type { CollegeProfileRecord } from "@/lib/api/college-profiles";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { OverviewPanel } from "@/modules/website-admin/overview-panel";

export default async function CollegeWebsiteOverviewPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let profile: CollegeProfileRecord | null = null;
  let contact: CollegeContactRecord | null = null;
  try {
    [profile, contact] = await Promise.all([
      adminTenantJson<CollegeProfileRecord | null>(shell.tenant.id, "college-profile"),
      adminTenantJson<CollegeContactRecord | null>(shell.tenant.id, "college-contact"),
    ]);
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return <OverviewPanel college={shell.college} profile={profile} contact={contact} />;
}
