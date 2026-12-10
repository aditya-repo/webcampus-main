"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ExternalLink, Globe } from "lucide-react";

import type { CollegeContactRecord } from "@/lib/api/college-contacts";
import type { CollegeProfileRecord } from "@/lib/api/college-profiles";

import { CollegeContactForm } from "./college-contact-form";
import { CollegeProfileForm } from "./college-profile-form";
import type { CollegeDetail } from "./types";
import { StatusBadge } from "./status-badge";

type CollegeOverviewTabProps = {
  college: CollegeDetail;
  profile: CollegeProfileRecord | null;
  contact: CollegeContactRecord | null;
  onProfileSaved: (profile: CollegeProfileRecord) => void;
  onContactSaved: (contact: CollegeContactRecord) => void;
};

export function CollegeOverviewTab({
  college,
  profile,
  contact,
  onProfileSaved,
  onContactSaved,
}: CollegeOverviewTabProps) {
  const router = useRouter();
  const website =
    profile?.officialWebsite ?? (college.domain !== "—" ? college.website : null);

  function handleProfileSaved(saved: CollegeProfileRecord) {
    onProfileSaved(saved);
    router.refresh();
  }

  function handleContactSaved(saved: CollegeContactRecord) {
    onContactSaved(saved);
    router.refresh();
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div>
        <p className="text-[12px] text-slate-400">{college.name} / Overview</p>
        <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">Overview</h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Manage college profile, contact details, and website status for this institution.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SectionCard title="College profile" className="min-w-0">
            <CollegeProfileForm
              tenantId={college.id}
              fallbackCollegeName={college.name}
              initial={profile}
              onSaved={handleProfileSaved}
            />
          </SectionCard>

          <SectionCard title="Contact & location" className="min-w-0">
            <CollegeContactForm
              tenantId={college.id}
              initial={contact}
              onSaved={handleContactSaved}
              fieldGrid="single"
            />
          </SectionCard>
        </div>

        <section className="rounded-xl border border-red-200 bg-red-50/30 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-red-500" strokeWidth={1.75} />
            <div>
              <h2 className="text-[13px] font-semibold text-red-700">Danger zone</h2>
              <p className="mt-1 text-[12.5px] text-red-600/90">
                Suspending the college will disable public access to the website and admin panel.
              </p>
            </div>
          </div>
        </section>
      </div>

      <aside className="min-w-0 space-y-4">
        <SidebarCard title="Status">
          <StatusBadge status={college.status} />
        </SidebarCard>

        <SidebarCard title="Tenant">
          <dl className="space-y-3 text-[12.5px]">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Location
              </dt>
              <dd className="mt-0.5 font-medium text-slate-800">{college.location}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Primary domain
              </dt>
              <dd className="mt-0.5 font-medium text-slate-800">
                {college.domain === "—" ? "—" : college.domain}
              </dd>
            </div>
          </dl>
        </SidebarCard>

        {website && (
          <SidebarCard title="Quick links">
            <Link
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[12.5px] text-slate-700 hover:bg-slate-50"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
                <span className="truncate">Official website</span>
              </span>
              <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
            </Link>
          </SidebarCard>
        )}
      </aside>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={[
        "rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <h2 className="mb-4 text-[14px] font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function SidebarCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h2 className="mb-3 text-[13px] font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}
