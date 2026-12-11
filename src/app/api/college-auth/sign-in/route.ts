import { z } from "zod";

import {
  isCollegeSignInConfigured,
  isSameOriginRequest,
  startCollegeSession,
} from "@/lib/college-auth/session";
import { adminCollegeSignIn, readPublishedTenant } from "@/lib/platform/v1/admin-api";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_ADDRESS = 20;
const attemptsByAddress = new Map<string, { count: number; startedAt: number }>();

const bodySchema = z.object({
  identifier: z.string().trim().min(1).max(255),
  password: z.string().min(1).max(128),
});

function jsonError(status: number, message: string, headers?: Record<string, string>) {
  return Response.json({ error: message }, { status, headers });
}

function clientAddress(request: Request) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

function tooManyFromAddress(address: string) {
  const now = Date.now();
  if (attemptsByAddress.size > 10_000) {
    for (const [key, entry] of attemptsByAddress) {
      if (now - entry.startedAt > WINDOW_MS) attemptsByAddress.delete(key);
    }
  }
  const entry = attemptsByAddress.get(address);
  if (!entry || now - entry.startedAt > WINDOW_MS) {
    attemptsByAddress.set(address, { count: 1, startedAt: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS_PER_ADDRESS;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return jsonError(403, "Sign in from the college website.");
  if (!isCollegeSignInConfigured()) return jsonError(503, "College sign-in is not set up on this server yet.");
  if (tooManyFromAddress(clientAddress(request))) {
    return jsonError(429, "Too many sign-in attempts. Try again in 15 minutes.", { "Retry-After": "900" });
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return jsonError(422, "Enter your email or username and password.");

  const published = await readPublishedTenant();
  if (published.status !== "ready") return jsonError(404, "This college website was not found.");

  try {
    const address = clientAddress(request);
    const result = await adminCollegeSignIn(
      published.tenantId,
      body.data.identifier,
      body.data.password,
      address === "local" ? null : address,
    );
    if (!result.ok) {
      return jsonError(result.status, result.message, result.retryAfter ? { "Retry-After": result.retryAfter } : undefined);
    }
    if (result.user.tenantId !== published.tenantId) return jsonError(502, "Could not sign in.");

    await startCollegeSession(result.user);
    return Response.json({
      ok: true,
      user: { fullName: result.user.fullName, role: result.user.role, roles: result.user.roles ?? [result.user.role] },
    });
  } catch (error) {
    console.error("College sign-in failed", error);
    return jsonError(502, "College sign-in is not available right now.");
  }
}
