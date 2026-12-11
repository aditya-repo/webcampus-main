import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import {
  canViewContactForms,
  canViewWebsiteArea,
  formatRoles,
} from "@/lib/college-auth/permissions";
import { isCollegeSignInConfigured, requireCollegeSession } from "@/lib/college-auth/session";
import { loadCollegeAdminShell } from "@/lib/platform/v1/college-admin";
import { AdminShell } from "@/modules/website-admin/admin-shell";
import { ImpersonationFrame } from "@/modules/website-admin/impersonation-frame";
import { WebsiteAdminProviders } from "@/modules/website-admin/providers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Website admin",
  robots: { index: false, follow: false },
};

export default async function CollegeWebsiteAdminLayout({ children }: { children: ReactNode }) {
  // Production serves the dashboard only once staff sign-in is fully configured.
  if (process.env.NODE_ENV === "production" && !isCollegeSignInConfigured()) notFound();

  // Each page checks which area (website or contact forms) the user may see.
  const session = await requireCollegeSession();
  const shell = await loadCollegeAdminShell();
  const collegeName = shell.status === "ready" ? shell.college.name : "College website";
  const { user, permissions } = session;

  return (
    <WebsiteAdminProviders>
      <AdminShell
        collegeName={collegeName}
        user={{ fullName: user.fullName, role: formatRoles(user) }}
        canManageUsers={permissions.includes("users")}
        canViewWebsite={canViewWebsiteArea(permissions)}
        canViewContactForms={canViewContactForms(permissions)}
      >
        {children}
      </AdminShell>
      {session.impersonation ? (
        <ImpersonationFrame
          impersonator={session.impersonation.impersonator}
          collegeName={collegeName}
          expiresAt={session.impersonation.expiresAt}
        />
      ) : null}
    </WebsiteAdminProviders>
  );
}
