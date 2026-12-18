import type { HomepageSectionsRecord } from "@/lib/api/homepage-sections";
import type { SiteMediaRecord } from "@/lib/api/site-media";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { collegeAdminMediaPreviewUrl } from "@/lib/media/tenant-media-space";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import {
  DEFAULT_PRINCIPAL_MESSAGE,
  PrincipalMessageView,
} from "@/modules/website-admin/principal-message-view";

export default async function CollegeWebsitePrincipalMessagePage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let sections: HomepageSectionsRecord;
  let siteMedia: SiteMediaRecord | null;
  try {
    [sections, siteMedia] = await Promise.all([
      adminTenantJson<HomepageSectionsRecord>(shell.tenant.id, "homepage-sections"),
      // The photo is only a preview here; the page still works without it.
      adminTenantJson<SiteMediaRecord>(shell.tenant.id, "site-media").catch(() => null),
    ]);
  } catch {
    return <AdminUnavailable status="error" />;
  }

  const principal = siteMedia?.principal;
  const photoUrl = principal
    ? collegeAdminMediaPreviewUrl(principal)
    : null;

  return (
    <PrincipalMessageView
      initial={sections.principalMessage ?? DEFAULT_PRINCIPAL_MESSAGE}
      photoUrl={photoUrl}
    />
  );
}
