import { cache } from "react";

import { resolveCollegeLookup } from "./load-college-site";
import { fetchPublishedSiteConfig, fetchResolvedPublishedTenant } from "./site-config";

const API_VERSION = "v1";
const TENANT_GATE_TTL_MS = 5 * 60 * 1000;

export type PublishedTenantGate =
  | { status: "unconfigured" }
  | { status: "missing" }
  | { status: "ready"; base: string; tenantId: string };

type CachedTenantGate = {
  base: string;
  lookupKey: string;
  tenantId: string;
  expiresAt: number;
};

let tenantGateCache: CachedTenantGate | null = null;

function lookupKey(lookup: { slug: string } | { domain: string }) {
  return "slug" in lookup ? `slug:${lookup.slug}` : `domain:${lookup.domain}`;
}

async function resolveTenantGate(base: string): Promise<PublishedTenantGate> {
  const lookup = await resolveCollegeLookup();
  const key = lookupKey(lookup);
  const now = Date.now();

  if (
    tenantGateCache &&
    tenantGateCache.base === base &&
    tenantGateCache.lookupKey === key &&
    tenantGateCache.expiresAt > now
  ) {
    return { status: "ready", base, tenantId: tenantGateCache.tenantId };
  }

  const resolved = await fetchResolvedPublishedTenant(lookup);
  if (!resolved?.tenant?.id) {
    const config = await fetchPublishedSiteConfig(lookup);
    if (!config) return { status: "missing" };
    tenantGateCache = {
      base,
      lookupKey: key,
      tenantId: config.tenant.id,
      expiresAt: now + TENANT_GATE_TTL_MS,
    };
    return { status: "ready", base, tenantId: config.tenant.id };
  }

  tenantGateCache = {
    base,
    lookupKey: key,
    tenantId: resolved.tenant.id,
    expiresAt: now + TENANT_GATE_TTL_MS,
  };
  return { status: "ready", base, tenantId: resolved.tenant.id };
}

/** Resolves admin base URL + tenant id for server-side college API calls. Cached briefly in-process. */
export const readPublishedTenant = cache(async function readPublishedTenant(): Promise<PublishedTenantGate> {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
  if (!base) return { status: "unconfigured" };

  try {
    return await resolveTenantGate(base);
  } catch {
    return { status: "missing" };
  }
});

/**
 * Server-to-server credential for the admin's management API. Set the same
 * WEBCAMPUS_ADMIN_SERVICE_TOKEN in both apps. Never send it to the browser.
 */
export function adminServiceHeaders(): Record<string, string> {
  const token = process.env.WEBCAMPUS_ADMIN_SERVICE_TOKEN?.trim();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export type CollegeSessionUser = {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  username: string | null;
  /** The first of `roles`. */
  role: string;
  /** Every role; older admin APIs send only `role`. */
  roles?: string[];
  sessionKey: string;
};

export type CollegeSignInResult =
  | { ok: true; user: CollegeSessionUser }
  | { ok: false; status: number; message: string; retryAfter?: string };

function adminUrl(path: string) {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
  if (!base) throw new Error("College admin API is not configured");
  return new URL(path, base);
}

/** Checks a staff member's credentials with the admin API. Server only. */
export async function adminCollegeSignIn(
  tenantId: string,
  identifier: string,
  password: string,
  clientIp?: string | null,
): Promise<CollegeSignInResult> {
  const response = await fetch(adminUrl(`/api/v1/tenants/${encodeURIComponent(tenantId)}/college-auth/sign-in`), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Api-Version": API_VERSION,
      ...adminServiceHeaders(),
      // For the control plane's activity log (failed sign-ins show where they came from).
      ...(clientIp ? { "X-WebCampus-Client-IP": clientIp } : {}),
    },
    body: JSON.stringify({ identifier, password }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const payload = (await response.json().catch(() => null)) as
    | { user?: CollegeSessionUser; error?: string; code?: string }
    | null;

  if (response.ok && payload?.user) return { ok: true, user: payload.user };
  if (response.status === 401 && payload?.code !== "INVALID_CREDENTIALS") {
    console.warn("The admin API refused college sign-in. Set the same WEBCAMPUS_ADMIN_SERVICE_TOKEN in both apps.");
    return { ok: false, status: 503, message: "College sign-in is not available right now." };
  }
  if (response.status === 401 || response.status === 422 || response.status === 429) {
    return {
      ok: false,
      status: response.status,
      message: payload?.error ?? "Could not sign in.",
      retryAfter: response.headers.get("Retry-After") ?? undefined,
    };
  }
  return { ok: false, status: 502, message: "College sign-in is not available right now." };
}

/** Returns the staff member while the account is active, or null. Server only. */
export async function fetchCollegeSessionUser(
  tenantId: string,
  userId: string,
): Promise<CollegeSessionUser | null> {
  const response = await fetch(
    adminUrl(
      `/api/v1/tenants/${encodeURIComponent(tenantId)}/college-auth/users/${encodeURIComponent(userId)}`,
    ),
    {
      headers: { Accept: "application/json", "X-Api-Version": API_VERSION, ...adminServiceHeaders() },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) return null;
  const payload = (await response.json().catch(() => null)) as { user?: CollegeSessionUser } | null;
  return payload?.user ?? null;
}

export type ImpersonationGrant = {
  sessionId: string;
  tenantId: string;
  impersonator: string;
  expiresAt: string;
  returnUrl: string;
};

/** Exchanges a one-time impersonation link from the control plane. Server only. */
export async function redeemImpersonationLink(
  token: string,
): Promise<{ ok: true; grant: ImpersonationGrant } | { ok: false; status: number; message: string }> {
  const response = await fetch(adminUrl("/api/v1/impersonation/redeem"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Api-Version": API_VERSION,
      ...adminServiceHeaders(),
    },
    body: JSON.stringify({ token }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const payload = (await response.json().catch(() => null)) as (ImpersonationGrant & { error?: string }) | null;
  if (response.ok && payload?.sessionId) return { ok: true, grant: payload };
  return { ok: false, status: response.status, message: payload?.error ?? "Could not open the session." };
}

/** True while the control plane still counts the impersonation session as active. Server only. */
export async function isImpersonationActive(tenantId: string, sessionId: string) {
  const url = adminUrl(`/api/v1/impersonation/${encodeURIComponent(sessionId)}`);
  url.searchParams.set("tenant", tenantId);
  const response = await fetch(url, {
    headers: { Accept: "application/json", "X-Api-Version": API_VERSION, ...adminServiceHeaders() },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return false;
  const payload = (await response.json().catch(() => null)) as { active?: boolean } | null;
  return payload?.active === true;
}

/** Records the end of an impersonation session (the admin chose Exit). Server only. */
export async function endImpersonationSession(tenantId: string, sessionId: string) {
  await fetch(adminUrl(`/api/v1/impersonation/${encodeURIComponent(sessionId)}/end`), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Api-Version": API_VERSION,
      ...adminServiceHeaders(),
    },
    body: JSON.stringify({ tenantId }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}

export async function adminTenantJson<T>(tenantId: string, suffix: string): Promise<T> {
  const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
  if (!base) throw new Error("College admin API is not configured");

  const path = suffix
    ? `/api/v1/tenants/${tenantId}/${suffix.replace(/^\/+/, "")}`
    : `/api/v1/tenants/${tenantId}`;
  const response = await fetch(new URL(path, base), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "X-Api-Version": API_VERSION,
      ...adminServiceHeaders(),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`College admin API responded ${response.status}`);
  }

  return (await response.json()) as T;
}
