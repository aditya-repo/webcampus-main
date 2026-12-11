import { createHmac, timingSafeEqual } from "crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  fetchCollegeSessionUser,
  isImpersonationActive,
  readPublishedTenant,
  type CollegeSessionUser,
  type ImpersonationGrant,
} from "@/lib/platform/v1/admin-api";

import { COLLEGE_SESSION_COOKIE, collegeSessionSecret as sessionSecret } from "./config";
import { permissionsForRoles, type CollegePermission } from "./permissions";

// Server-only module: reads the session secret and calls the admin API.

export { COLLEGE_SESSION_COOKIE, isCollegeSignInConfigured } from "./config";
const SESSION_SECONDS = 12 * 60 * 60;

/** i, n and r are set only while a platform admin impersonates (session id, name, return URL). */
type SessionPayload = { u: string; t: string; k: string; exp: number; i?: string; n?: string; r?: string };

export type CollegeImpersonation = {
  sessionId: string;
  impersonator: string;
  expiresAt: number;
  returnUrl: string;
};

export type CollegeSession = {
  tenantId: string;
  user: CollegeSessionUser;
  permissions: CollegePermission[];
  /** Present when a platform admin is signed in through the control plane. */
  impersonation?: CollegeImpersonation;
};

/** A platform admin impersonating gets every permission, as Administrator and Student Affairs. */
const IMPERSONATION_ROLES = ["Administrator", "Student Affairs"];

function sign(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

function encodeSession(payload: SessionPayload, secret: string) {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${data}.${sign(data, secret)}`;
}

function decodeSession(token: string | undefined, secret: string): SessionPayload | null {
  if (!token) return null;
  const [data, signature] = token.split(".");
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.u || !payload.t || !payload.k || !Number.isFinite(payload.exp)) return null;
    return payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

/** Sets the session cookie. Call only from a Route Handler or Server Function. */
export async function startCollegeSession(user: CollegeSessionUser) {
  const secret = sessionSecret();
  if (!secret) throw new Error("WEBCAMPUS_COLLEGE_SESSION_SECRET is not configured");
  const payload: SessionPayload = {
    u: user.id,
    t: user.tenantId,
    k: user.sessionKey,
    exp: Date.now() + SESSION_SECONDS * 1000,
  };
  const jar = await cookies();
  jar.set(COLLEGE_SESSION_COOKIE, encodeSession(payload, secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

/** Signs a platform admin in for an impersonation session, until it expires. */
export async function startImpersonationSession(grant: ImpersonationGrant) {
  const secret = sessionSecret();
  if (!secret) throw new Error("WEBCAMPUS_COLLEGE_SESSION_SECRET is not configured");
  const expiresAt = Date.parse(grant.expiresAt);
  const payload: SessionPayload = {
    u: "impersonation",
    t: grant.tenantId,
    k: "-",
    exp: expiresAt,
    i: grant.sessionId,
    n: grant.impersonator.slice(0, 120),
    r: grant.returnUrl,
  };
  const jar = await cookies();
  jar.set(COLLEGE_SESSION_COOKIE, encodeSession(payload, secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.max(60, Math.floor((expiresAt - Date.now()) / 1000)),
  });
}

/** Clears the session cookie. Call only from a Route Handler or Server Function. */
export async function endCollegeSession() {
  const jar = await cookies();
  jar.delete(COLLEGE_SESSION_COOKIE);
}

/**
 * The signed-in staff member for this college website, or null. The cookie
 * must belong to the college this hostname serves, and the admin API must
 * confirm the account is still active with the same password.
 */
export const getCollegeSession = cache(async function getCollegeSession(): Promise<CollegeSession | null> {
  const secret = sessionSecret();
  if (!secret) return null;

  const jar = await cookies();
  const payload = decodeSession(jar.get(COLLEGE_SESSION_COOKIE)?.value, secret);
  if (!payload) return null;

  const published = await readPublishedTenant();
  if (published.status !== "ready" || published.tenantId !== payload.t) return null;

  if (payload.i) {
    // Impersonation: the control plane must still count the session as active.
    const active = await isImpersonationActive(payload.t, payload.i).catch(() => false);
    if (!active) return null;
    const impersonator = payload.n ?? "Platform admin";
    return {
      tenantId: payload.t,
      user: {
        id: `impersonation-${payload.i}`,
        tenantId: payload.t,
        fullName: `${impersonator} (platform admin)`,
        email: "",
        username: null,
        role: IMPERSONATION_ROLES[0],
        roles: IMPERSONATION_ROLES,
        sessionKey: "-",
      },
      permissions: permissionsForRoles(IMPERSONATION_ROLES),
      impersonation: {
        sessionId: payload.i,
        impersonator,
        expiresAt: payload.exp,
        returnUrl: payload.r ?? "/admin/login",
      },
    };
  }

  const user = await fetchCollegeSessionUser(payload.t, payload.u).catch(() => null);
  if (!user || user.tenantId !== payload.t || user.sessionKey !== payload.k) return null;

  return { tenantId: payload.t, user, permissions: permissionsForRoles(user.roles?.length ? user.roles : [user.role]) };
});

/** For dashboard pages: redirects to the sign-in page without a valid session. */
export async function requireCollegeSession(): Promise<CollegeSession> {
  const session = await getCollegeSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** Rejects cross-site form posts. Browsers send Origin on POST, PUT, PATCH, and DELETE. */
export function isSameOriginRequest(request: Request) {
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return request.headers.get("sec-fetch-site") === "same-origin";
}
