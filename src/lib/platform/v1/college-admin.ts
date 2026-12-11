import { cache } from "react";

import type { CollegeDetail, CollegeStatus } from "@/modules/colleges/types";

import { adminTenantJson, readPublishedTenant } from "./admin-api";

type TenantRecord = {
  id: string;
  name: string;
  status: string;
  city: string | null;
  state: string | null;
  primaryDomain?: string | null;
};

export type CollegeAdminShell =
  | { status: "unconfigured" }
  | { status: "missing" }
  | { status: "ready"; tenant: TenantRecord; college: CollegeDetail };

function asStatus(status: string): CollegeStatus {
  const lower = status.toLowerCase();
  if (
    lower === "active" ||
    lower === "pending" ||
    lower === "suspended" ||
    lower === "archived"
  ) {
    return lower;
  }
  return "pending";
}

function hueFromId(id: string) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = id.charCodeAt(index) + ((hash << 5) - hash);
  }
  return String(Math.abs(hash) % 360);
}

function shortName(name: string) {
  const acronym = name
    .split(" ")
    .filter((part) => part.length > 2)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return acronym.length >= 2 ? acronym : name.slice(0, 12);
}

export function toCollegeDetail(tenant: TenantRecord): CollegeDetail {
  const location = [tenant.city, tenant.state].filter(Boolean).join(", ");
  const domain = tenant.primaryDomain?.trim() || "";

  return {
    id: tenant.id,
    name: tenant.name,
    shortName: shortName(tenant.name),
    institutionType: "—",
    location: location || "—",
    state: tenant.state ?? "—",
    domain: domain || "—",
    status: asStatus(tenant.status),
    plan: "Professional",
    logoHue: hueFromId(tenant.id),
    establishedYear: "—",
    description: `${tenant.name} website admin.`,
    email: domain ? `info@${domain}` : "—",
    phone: "—",
    website: domain ? `https://${domain}` : "—",
    address: location || "—",
    helpline: "—",
    fax: "—",
    theme: {
      primary: "#0A2540",
      secondary: "#F5F4EF",
      accent: "#C4973A",
      text: "#1F2937",
      headingFont: "Source Serif 4",
      bodyFont: "Inter",
    },
    healthChecks: [],
    lastChecked: "—",
    metrics: [],
    adminNotes: "",
  };
}

const SHELL_TTL_MS = 60_000;

let shellCache: { tenantId: string; tenant: TenantRecord; expiresAt: number } | null = null;

export const loadCollegeAdminShell = cache(async function loadCollegeAdminShell(): Promise<CollegeAdminShell> {
  const published = await readPublishedTenant();
  if (published.status !== "ready") return published;

  const now = Date.now();
  if (
    shellCache &&
    shellCache.tenantId === published.tenantId &&
    shellCache.expiresAt > now
  ) {
    return {
      status: "ready",
      tenant: shellCache.tenant,
      college: toCollegeDetail(shellCache.tenant),
    };
  }

  try {
    const tenant = await adminTenantJson<TenantRecord>(published.tenantId, "");
    shellCache = { tenantId: tenant.id, tenant, expiresAt: now + SHELL_TTL_MS };
    return { status: "ready", tenant, college: toCollegeDetail(tenant) };
  } catch (error) {
    if (error instanceof Error && error.message.endsWith(" 401")) {
      console.warn(
        "The admin API refused the college editor. Set the same WEBCAMPUS_ADMIN_SERVICE_TOKEN in both apps.",
      );
    }
    return { status: "missing" };
  }
});
