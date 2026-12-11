import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getCollegeSession, isCollegeSignInConfigured } from "@/lib/college-auth/session";
import { loadCollegeAdminShell } from "@/lib/platform/v1/college-admin";
import { CollegeSignInForm } from "@/modules/college-auth/college-sign-in-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function CollegeSignInPage() {
  if (process.env.NODE_ENV === "production" && !isCollegeSignInConfigured()) notFound();

  const shell = await loadCollegeAdminShell();
  if (shell.status === "missing") notFound();

  if (await getCollegeSession()) redirect("/admin");

  const collegeName = shell.status === "ready" ? shell.college.name : "College website";
  const configured = shell.status === "ready" && isCollegeSignInConfigured();

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f4f6fa] px-4 py-10 text-slate-800">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            Website admin
          </p>
          <h1 className="mt-2 text-[22px] font-semibold tracking-tight text-slate-900">{collegeName}</h1>
          <p className="mt-1 text-[13px] text-slate-500">Sign in with your college staff account.</p>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {configured ? (
            <CollegeSignInForm />
          ) : (
            <p className="text-[13px] leading-6 text-slate-600">
              Staff sign-in is not set up on this server yet. Ask the platform team to finish the
              college app setup.
            </p>
          )}
        </section>

        <p className="mt-4 text-center text-[12px] leading-5 text-slate-500">
          Forgot your password? Ask your college administrator or the platform team to reset it.
        </p>
      </div>
    </main>
  );
}
