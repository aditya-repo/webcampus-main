import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { UsersPermissionsView } from "@/modules/colleges/users-permissions-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function CollegeWebsiteUsersPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  if (!shell.session.permissions.includes("users")) return <AdminUnavailable status="forbidden" />;
  return <UsersPermissionsView college={shell.college} />;
}
