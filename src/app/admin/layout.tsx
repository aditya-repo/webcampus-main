import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { loadCollegeAdminShell } from "@/lib/platform/v1/college-admin";
import { AdminShell } from "@/modules/website-admin/admin-shell";
import { WebsiteAdminProviders } from "@/modules/website-admin/providers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Website admin",
  robots: { index: false, follow: false },
};

export default async function CollegeWebsiteAdminLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();

  const shell = await loadCollegeAdminShell();
  const collegeName = shell.status === "ready" ? shell.college.name : "College website";

  return (
    <WebsiteAdminProviders>
      <AdminShell collegeName={collegeName}>{children}</AdminShell>
    </WebsiteAdminProviders>
  );
}
