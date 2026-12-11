import { NextResponse, type NextRequest } from "next/server";

import { COLLEGE_SESSION_COOKIE, isCollegeSignInConfigured } from "@/lib/college-auth/config";

// Quick redirect for visitors with no staff session cookie. The real check
// (signature, college, active account, role) runs in each dashboard page and
// in /api/college.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login" || !isCollegeSignInConfigured()) return NextResponse.next();
  if (request.cookies.has(COLLEGE_SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: "/admin/:path*",
};
