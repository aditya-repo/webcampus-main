import { loadCollegeAdminShell } from "@/lib/platform/v1/college-admin";
import { UsersPermissionsView } from "@/modules/colleges/users-permissions-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function CollegeWebsiteUsersPage() {
  const shell = await loadCollegeAdminShell();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  return <UsersPermissionsView college={shell.college} />;
}
