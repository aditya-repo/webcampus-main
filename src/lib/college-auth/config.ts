export const COLLEGE_SESSION_COOKIE = "wbc_college_session";

const MIN_PRODUCTION_SECRET_LENGTH = 32;

/** The key that signs staff session cookies. Development has a fallback. */
export function collegeSessionSecret(): string | null {
  const secret = process.env.WEBCAMPUS_COLLEGE_SESSION_SECRET;
  if (process.env.NODE_ENV === "production") {
    return secret && secret.trim().length >= MIN_PRODUCTION_SECRET_LENGTH ? secret : null;
  }
  return secret || "webcampus-college-dev-session-secret";
}

/** True when this server can sign college staff in. */
export function isCollegeSignInConfigured() {
  return Boolean(
    collegeSessionSecret() &&
      process.env.WEBCAMPUS_ADMIN_SERVICE_TOKEN?.trim() &&
      process.env.WEBCAMPUS_ADMIN_API_URL?.trim(),
  );
}
