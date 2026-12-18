import Link from "next/link";

/** 404 inside the staff admin: plain, so the public site's header never appears here. */
export default function AdminNotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <title>Page not found</title>
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Error 404</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-3 text-sm text-slate-600">This admin page does not exist, or you no longer have access to it.</p>
        <Link
          href="/admin"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
