import { isCollegeSignInConfigured, startImpersonationSession } from "@/lib/college-auth/session";
import { readPublishedTenant, redeemImpersonationLink } from "@/lib/platform/v1/admin-api";

/**
 * Opens an impersonation session from the control plane's one-time link
 * (valid 2 minutes, usable once), then sends the browser to the dashboard.
 */

function problem(status: number, message: string) {
  const html = `<!doctype html><meta charset="utf-8"><title>Impersonation</title>
<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1rem;color:#0f172a">
<h1 style="font-size:1.25rem">Could not open the college admin</h1><p>${message}</p>
<p style="color:#64748b">Go back to the control plane's Impersonation Log and start a new session.</p></body>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export async function GET(request: Request) {
  if (!isCollegeSignInConfigured()) return problem(503, "Staff sign-in is not set up on this server yet.");
  const token = new URL(request.url).searchParams.get("token");
  if (!token || token.length > 2000) return problem(400, "The link is incomplete.");

  const published = await readPublishedTenant();
  if (published.status !== "ready") return problem(404, "This college website was not found.");

  const result = await redeemImpersonationLink(token).catch(() => null);
  if (!result) return problem(502, "The control plane could not be reached.");
  if (!result.ok) return problem(result.status === 401 ? 410 : result.status, escapeHtml(result.message));
  if (result.grant.tenantId !== published.tenantId) {
    return problem(409, "This link is for a different college than the one this address serves.");
  }

  await startImpersonationSession(result.grant);
  // Relative Location keeps the college's own hostname; no-referrer keeps the token out of logs elsewhere.
  return new Response(null, {
    status: 303,
    headers: { Location: "/admin", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
