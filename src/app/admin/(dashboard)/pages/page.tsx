import type { CollegeSitePageRecord } from "@/lib/api/college-site-pages";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { PagesView } from "@/modules/colleges/pages-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function AdminPagesPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let pages: {
    data: CollegeSitePageRecord[];
    meta: { total: number; totalPages: number };
  };
  try {
    pages = await adminTenantJson<{
      data: CollegeSitePageRecord[];
      meta: { total: number; totalPages: number };
    }>(shell.tenant.id, "site-pages?page=1&pageSize=10");
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return (
    <PagesView
      college={shell.college}
      initialPages={pages.data}
      initialTotal={pages.meta.total}
      initialTotalPages={pages.meta.totalPages}
    />
  );
}
