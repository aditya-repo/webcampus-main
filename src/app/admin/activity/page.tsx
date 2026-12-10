import { loadCollegeAdminShell } from "@/lib/platform/v1/college-admin";
import { ActivityLogView } from "@/modules/website-admin/activity-log-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function CollegeWebsiteActivityPage() {
  const shell = await loadCollegeAdminShell();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  return <ActivityLogView />;
}
