/**
 * What each college staff role may do. Keep role names in sync with
 * COLLEGE_USER_ROLES in src/shared/validation/college-user.validation.ts.
 *
 * "website", "notices", "media" and "users" are the website area: any of
 * them lets a user view the website pages of the dashboard, and each one
 * controls what they may save. "contact_forms" is separate: only it shows the
 * Contact Form pages (contact, complaints, grievance, RTI, anti-ragging),
 * which hold visitors' personal details.
 */
export type CollegePermission = "website" | "notices" | "media" | "users" | "contact_forms";

const ROLE_PERMISSIONS: Record<string, readonly CollegePermission[]> = {
  Administrator: ["website", "notices", "media", "users"],
  "Website Manager": ["website", "notices", "media"],
  Admission: ["notices", "media"],
  "Student Affairs": ["contact_forms"],
};

const WEBSITE_AREA: readonly CollegePermission[] = ["website", "notices", "media", "users"];

export function permissionsForRole(role: string): CollegePermission[] {
  return [...(ROLE_PERMISSIONS[role] ?? [])];
}

/** A user with several roles gets every permission any of them gives. */
export function permissionsForRoles(roles: readonly string[]): CollegePermission[] {
  const granted = new Set(roles.flatMap((role) => ROLE_PERMISSIONS[role] ?? []));
  return [...granted];
}

export function canViewWebsiteArea(permissions: readonly CollegePermission[]) {
  return permissions.some((permission) => WEBSITE_AREA.includes(permission));
}

export function canViewContactForms(permissions: readonly CollegePermission[]) {
  return permissions.includes("contact_forms");
}

/** Where a signed-in user lands: the overview, or the first contact form page. */
export function collegeAdminHome(permissions: readonly CollegePermission[]) {
  if (canViewWebsiteArea(permissions)) return "/admin";
  if (canViewContactForms(permissions)) return "/admin/contact-forms/contact";
  return null;
}

function isContactFormApi(path: string) {
  return path === "contact-messages" || path.startsWith("contact-messages/");
}

/**
 * The permission an /api/college request needs. `path` is the part after
 * /api/college/, such as "users/abc". Reads of website content need any
 * website-area permission ("website-area"); changes need the specific one.
 */
export function permissionForCollegeApi(
  path: string,
  method: string,
): CollegePermission | "website-area" | "signed-in" {
  // Messages with the WebCampus team: the college's shared inbox, for all its staff.
  if (path === "messages" || path.startsWith("messages/")) return "signed-in";
  // Visitors' messages are only for Student Affairs, even to read.
  if (isContactFormApi(path)) return "contact_forms";
  // Staff accounts include email addresses, so even listing them needs "users".
  if (path === "users" || path.startsWith("users/")) return "users";
  if (method === "GET" || method === "HEAD") return "website-area";
  if (path === "homepage-sections") return "notices";
  if (path === "media" || path.startsWith("media/")) return "media";
  // Everything else, including the faculty directory, is website content.
  return "website";
}

export function hasCollegeApiPermission(
  permissions: readonly CollegePermission[],
  needed: CollegePermission | "website-area" | "signed-in",
) {
  if (needed === "signed-in") return true;
  return needed === "website-area" ? canViewWebsiteArea(permissions) : permissions.includes(needed);
}

/** "Website Manager, Student Affairs" for messages and the sidebar. */
export function formatRoles(user: { role: string; roles?: readonly string[] }) {
  return (user.roles?.length ? user.roles : [user.role]).join(", ");
}
