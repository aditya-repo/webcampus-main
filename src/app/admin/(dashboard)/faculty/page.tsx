import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { FacultyDirectoryView } from "@/modules/website-admin/faculty/faculty-directory-view";

export default async function CollegeFacultyDirectoryPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  return (
    <FacultyDirectoryView
      college={shell.college}
      canEdit={shell.session.permissions.includes("website")}
    />
  );
}
