import { endCollegeSession, getCollegeSession, isSameOriginRequest } from "@/lib/college-auth/session";
import { endImpersonationSession } from "@/lib/platform/v1/admin-api";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Sign out from the college website." }, { status: 403 });
  }
  // Signing out of an impersonation session also ends it in the control plane.
  const session = await getCollegeSession();
  if (session?.impersonation) {
    await endImpersonationSession(session.tenantId, session.impersonation.sessionId).catch(() => undefined);
    await endCollegeSession();
    return new Response(null, { status: 303, headers: { Location: session.impersonation.returnUrl } });
  }
  await endCollegeSession();
  // Relative Location keeps the college's own hostname and scheme behind the tunnel.
  return new Response(null, { status: 303, headers: { Location: "/admin/login" } });
}
