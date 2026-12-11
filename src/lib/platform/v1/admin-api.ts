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
