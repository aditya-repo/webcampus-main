import { notFound, redirect } from "next/navigation";

import { loadCollegeAdminShell, type CollegeAdminShell } from "@/lib/platform/v1/college-admin";

import {
  canViewContactForms,
  canViewWebsiteArea,
  collegeAdminHome,
} from "./permissions";
import { requireCollegeSession, type CollegeSession } from "./session";

export type SignedInCollegeAdmin = CollegeAdminShell & { session: CollegeSession };

/**
 * "website": the Website view pages. "contact_forms": the Contact Form pages.
 * "messages": the inbox with the WebCampus team, open to every staff member.
 */
export type CollegeAdminArea = "website" | "contact_forms" | "messages";

/**
 * Call at the top of every /admin dashboard page, not only in the layout:
 * layouts do not run again on client navigation, so each page checks the
 * session itself. Redirects to /admin/login without a valid session, and to
 * the user's own home page when their roles do not include this area.
 */
export async function loadSignedInCollegeAdmin(
  area: CollegeAdminArea = "website",
): Promise<SignedInCollegeAdmin> {
  const session = await requireCollegeSession();
  const allowed =
    area === "messages"
      ? true
      : area === "website"
        ? canViewWebsiteArea(session.permissions)
        : canViewContactForms(session.permissions);
  if (!allowed) {
    const home = collegeAdminHome(session.permissions);
    if (home) redirect(home);
    notFound();
  }
  const shell = await loadCollegeAdminShell();
  return { ...shell, session };
}
