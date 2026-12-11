import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import type { SiteMediaRecord } from "@/lib/api/site-media";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { MediaUploadsView } from "@/modules/website-admin/media-uploads-view";

export default async function CollegeWebsiteMediaPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let siteMedia: SiteMediaRecord;
  try {
    siteMedia = await adminTenantJson<SiteMediaRecord>(shell.tenant.id, "site-media");
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return <MediaUploadsView tenantId={shell.tenant.id} initial={siteMedia} />;
}
