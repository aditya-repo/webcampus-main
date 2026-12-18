import { revalidateTag } from "next/cache";

import {
  formatRoles,
  hasCollegeApiPermission,
  permissionForCollegeApi,
} from "@/lib/college-auth/permissions";
import {
  getCollegeSession,
  isCollegeSignInConfigured,
  isSameOriginRequest,
} from "@/lib/college-auth/session";
import { adminServiceHeaders, readPublishedTenant } from "@/lib/platform/v1/admin-api";
import { resolveCollegeLookup } from "@/lib/platform/v1/load-college-site";
import { siteConfigTag } from "@/lib/platform/v1/site-config";

const API_VERSION = "v1";

const ALLOWED: Array<{ pattern: RegExp; methods: string[] }> = [
  { pattern: /^college-profile$/, methods: ["GET", "PUT", "PATCH"] },
  { pattern: /^college-contact$/, methods: ["GET", "PUT", "PATCH"] },
  { pattern: /^branding$/, methods: ["GET", "PUT", "PATCH"] },
  { pattern: /^navigation$/, methods: ["GET"] },
  { pattern: /^navigation\/items$/, methods: ["POST"] },
  { pattern: /^navigation\/items\/[^/]+$/, methods: ["GET", "PATCH", "DELETE"] },
  { pattern: /^navigation\/seed$/, methods: ["POST"] },
  { pattern: /^navigation\/order$/, methods: ["PUT"] },
  { pattern: /^faculty$/, methods: ["GET", "POST"] },
  { pattern: /^faculty\/[^/]+$/, methods: ["GET", "PATCH", "DELETE"] },
  // Read only here: visitors send messages through the public /api/contact route.
  { pattern: /^contact-messages$/, methods: ["GET"] },
  { pattern: /^users$/, methods: ["GET", "POST"] },
  { pattern: /^users\/[^/]+$/, methods: ["PATCH", "DELETE"] },
  { pattern: /^media$/, methods: ["GET", "POST"] },
  { pattern: /^media\/[^/]+$/, methods: ["GET", "PATCH", "DELETE"] },
  { pattern: /^media\/[^/]+\/file$/, methods: ["GET"] },
  { pattern: /^activity$/, methods: ["GET"] },
  { pattern: /^homepage-sections$/, methods: ["GET", "PATCH"] },
  { pattern: /^site-media$/, methods: ["GET", "PATCH"] },
  { pattern: /^site-pages$/, methods: ["GET", "POST"] },
  { pattern: /^site-pages\/[^/]+$/, methods: ["PATCH", "DELETE"] },
  { pattern: /^messages$/, methods: ["GET", "POST"] },
  { pattern: /^messages\/[^/]+$/, methods: ["GET", "PATCH"] },
  { pattern: /^messages\/attachments$/, methods: ["POST"] },
  { pattern: /^messages\/attachments\/[^/]+$/, methods: ["GET", "DELETE"] },
  { pattern: /^messages\/[^/]+\/replies$/, methods: ["POST"] },
];

type RouteContext = { params: Promise<{ path: string[] }> };

function jsonError(status: number, message: string) {
  return Response.json(
    { error: message },
    { status, headers: { "X-Api-Version": API_VERSION } },
  );
}

function suffixFrom(parts: string[]) {
  if (parts.length === 0) return null;
  const decoded: string[] = [];
  for (const part of parts) {
    if (!part || part === "." || part === "..") return null;
    try {
      decoded.push(decodeURIComponent(part));
    } catch {
      return null;
    }
  }
  if (decoded.some((part) => part.includes("/") || part.includes("\\") || part === "..")) {
    return null;
  }
  return decoded.join("/");
}

async function proxy(request: Request, context: RouteContext) {
  if (process.env.NODE_ENV === "production" && !isCollegeSignInConfigured()) {
    return jsonError(404, "Not found");
  }

  const published = await readPublishedTenant();
  if (published.status === "unconfigured") {
    return jsonError(503, "College admin API is not configured");
  }
  if (published.status === "missing") {
    return jsonError(404, "College was not found");
  }

  const { path } = await context.params;
  const suffix = suffixFrom(path);
  const method = request.method.toUpperCase();
  const matches = suffix ? ALLOWED.filter((entry) => entry.pattern.test(suffix)) : [];
  if (!suffix || matches.length === 0) return jsonError(404, "Not found");
  if (!matches.some((entry) => entry.methods.includes(method))) {
    return jsonError(405, "Method not allowed");
  }

  if (method !== "GET" && method !== "HEAD" && !isSameOriginRequest(request)) {
    return jsonError(403, "Make changes from the college website admin.");
  }
  // getCollegeSession also checks that the session belongs to this hostname's college.
  const session = await getCollegeSession();
  if (!session || session.tenantId !== published.tenantId) {
    return jsonError(401, "Your session has ended. Sign in again.");
  }
  const permission = permissionForCollegeApi(suffix, method);
  if (!hasCollegeApiPermission(session.permissions, permission)) {
    return jsonError(
      403,
      `Your role (${formatRoles(session.user)}) does not allow this. Ask a college Administrator.`,
    );
  }

  const target = new URL(`/api/v1/tenants/${published.tenantId}/${suffix}`, published.base);
  target.search = new URL(request.url).search;

  const headers = new Headers(adminServiceHeaders());
  headers.set("Accept", request.headers.get("accept") ?? "application/json");
  headers.set("X-Api-Version", API_VERSION);
  // Lets the control plane's activity log name who made the change.
  if (session.impersonation) {
    headers.set("X-WebCampus-Impersonation", session.impersonation.sessionId);
    headers.set("X-WebCampus-Impersonator", session.impersonation.impersonator);
  } else {
    headers.set("X-WebCampus-Staff-User", session.user.id);
  }
  const contentType = request.headers.get("content-type");
  if (contentType && method !== "GET" && method !== "HEAD") {
    headers.set("Content-Type", contentType);
  }

  const upstream = await fetch(target, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer(),
    cache: "no-store",
  });

  if (upstream.status === 401) {
    return jsonError(
      502,
      "The admin API refused the college app. Set the same WEBCAMPUS_ADMIN_SERVICE_TOKEN in both apps.",
    );
  }

  // The public site is cached for up to 30 minutes; show this change straight away.
  if (upstream.ok && method !== "GET" && method !== "HEAD" && !suffix.startsWith("messages")) {
    revalidateTag(siteConfigTag(await resolveCollegeLookup()), { expire: 0 });
  }

  const responseType = upstream.headers.get("content-type") ?? "application/octet-stream";
  const bytes = await upstream.arrayBuffer();
  const payload = responseType.includes("json")
    ? new TextDecoder().decode(bytes).split(`/api/v1/tenants/${published.tenantId}/`).join("/api/college/")
    : bytes;

  const responseHeaders = new Headers({
    "Content-Type": responseType,
    "X-Api-Version": upstream.headers.get("X-Api-Version") ?? API_VERSION,
  });
  // Files (message attachments) keep how they open, their name and their safety headers.
  for (const name of ["Content-Disposition", "Cache-Control", "X-Content-Type-Options", "Content-Security-Policy"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(payload, { status: upstream.status, headers: responseHeaders });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
