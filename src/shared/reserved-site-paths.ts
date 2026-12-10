/**
 * `/admin` belongs to the college website's own admin.
 * Keep this in sync with webcampus-admin `src/shared/reserved-site-paths.ts`.
 */

export const RESERVED_ADMIN_PATH_MESSAGE =
  "/admin is reserved for the college website admin and cannot be used as a page.";

export const SYSTEM_GALLERY_NAV_PATH = "/gallery";

export const SYSTEM_NOTICES_PATH = "/notices";

export const PROTECTED_SYSTEM_NAV_MESSAGE =
  "The Gallery page is built into the site and cannot be deleted.";

const RESERVED_EXACT_LOWER = new Set([
  "/",
  SYSTEM_NOTICES_PATH,
  SYSTEM_GALLERY_NAV_PATH,
  "/robots.txt",
  "/sitemap.xml",
  "/favicon.ico",
]);

const RESERVED_PREFIX_LOWER = ["/admin", "/api", "/_next"] as const;

export function normalizeCollegeSitePath(slug: string) {
  let value = slug.trim();
  if (!value) return null;
  if (!value.startsWith("/")) value = `/${value}`;

  const hash = value.indexOf("#");
  if (hash >= 0) value = value.slice(0, hash);
  const query = value.indexOf("?");
  if (query >= 0) value = value.slice(0, query);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const decoded = decodeURIComponent(value);
      if (decoded === value) break;
      value = decoded;
    } catch {
      break;
    }
  }

  if (!value.startsWith("/")) return null;

  const parts: string[] = [];
  for (const part of value.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
      continue;
    }
    parts.push(part);
  }

  return `/${parts.join("/")}`.replace(/\/+$/, "") || "/";
}

export function isReservedCollegeAdminPath(slug: string | null | undefined) {
  if (!slug) return false;
  const path = normalizeCollegeSitePath(slug);
  if (!path) return false;
  const lower = path.toLowerCase();
  return lower === "/admin" || lower.startsWith("/admin/");
}

export function isHomeNavPath(slug: string | null | undefined) {
  if (!slug) return false;
  const path = normalizeCollegeSitePath(slug);
  return path === "/";
}

export function isProtectedSystemNavPath(slug: string | null | undefined) {
  if (!slug) return false;
  const path = normalizeCollegeSitePath(slug);
  return path?.toLowerCase() === SYSTEM_GALLERY_NAV_PATH;
}

export function isReservedSystemCollegePath(slug: string | null | undefined) {
  if (!slug) return false;
  const path = normalizeCollegeSitePath(slug);
  if (!path) return false;
  const lower = path.toLowerCase();
  if (RESERVED_EXACT_LOWER.has(lower)) return true;
  if (isReservedCollegeAdminPath(lower)) return true;
  return RESERVED_PREFIX_LOWER.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`),
  );
}

/** User-facing reason when a path cannot be used for nav or CMS pages. */
export function reservedCollegePathMessage(
  slug: string | null | undefined,
  options?: { allowGallery?: boolean; allowHome?: boolean },
) {
  if (!slug) return null;
  const path = normalizeCollegeSitePath(slug);
  if (!path) return "Enter a valid path";
  const lower = path.toLowerCase();

  if (lower === "/") {
    if (options?.allowHome) return null;
    return "The homepage path / is reserved for the Home link";
  }
  if (isReservedCollegeAdminPath(slug)) {
    return RESERVED_ADMIN_PATH_MESSAGE;
  }
  if (isProtectedSystemNavPath(slug)) {
    if (options?.allowGallery) return null;
    return `${SYSTEM_GALLERY_NAV_PATH} is reserved for the built-in Gallery page`;
  }
  if (lower === SYSTEM_NOTICES_PATH) {
    return `${SYSTEM_NOTICES_PATH} is reserved for the notices page`;
  }
  if (lower === "/robots.txt") {
    return "/robots.txt is reserved for search engine crawlers";
  }
  if (lower === "/sitemap.xml") {
    return "/sitemap.xml is reserved for the site map";
  }
  if (lower === "/favicon.ico") {
    return "/favicon.ico is reserved for the site icon";
  }
  if (lower === "/api" || lower.startsWith("/api/")) {
    return "/api is reserved for site APIs";
  }
  if (lower.startsWith("/_next")) {
    return "/_next is reserved for the site runtime";
  }

  return null;
}
