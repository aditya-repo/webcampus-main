/**
 * Shown while the home page loads the college's website from the control
 * plane: the page's shape (header, menu, banner, notices, about, gallery)
 * in grey, so the layout doesn't jump when the content arrives.
 */

function Bar({ className }: { className: string }) {
  return <span aria-hidden className={`block rounded bg-slate-200 ${className}`} />;
}

export default function HomeLoading() {
  return (
    <div
      className="flex min-h-screen flex-col bg-white motion-safe:animate-pulse"
      role="status"
      aria-live="polite"
      aria-label="Loading the college website"
    >
      {/* Header: logo and college name */}
      <div className="border-b border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <span aria-hidden className="h-14 w-14 shrink-0 rounded-full bg-slate-200 sm:h-16 sm:w-16" />
          <div className="min-w-0 flex-1 space-y-2">
            <Bar className="h-5 w-3/4 max-w-md" />
            <Bar className="h-3.5 w-1/2 max-w-xs" />
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="bg-slate-300/70">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-hidden px-4 py-3.5 sm:px-6 lg:px-8">
          {Array.from({ length: 7 }, (_, index) => (
            <Bar key={index} className="h-3.5 w-16 shrink-0 bg-slate-100/80" />
          ))}
        </div>
      </div>

      {/* Banner */}
      <div className="min-h-[250px] bg-slate-200 sm:min-h-[420px] lg:min-h-[500px]" />

      {/* Notices, important links, sign-in */}
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        {Array.from({ length: 3 }, (_, column) => (
          <div key={column} className="space-y-3 rounded-xl border border-slate-100 p-4">
            <Bar className="h-5 w-1/2" />
            {Array.from({ length: 5 }, (_, row) => (
              <Bar key={row} className="h-3.5 w-full" />
            ))}
          </div>
        ))}
      </div>

      {/* About, vision and mission */}
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-3 lg:px-8">
        <span aria-hidden className="min-h-[200px] rounded-lg bg-slate-200 sm:min-h-[240px] lg:min-h-[280px]" />
        {Array.from({ length: 2 }, (_, column) => (
          <div key={column} className="space-y-3 py-2">
            <Bar className="h-6 w-2/3" />
            {Array.from({ length: 6 }, (_, row) => (
              <Bar key={row} className={`h-3.5 ${row === 5 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        ))}
      </div>

      {/* Campus gallery */}
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Bar className="mx-auto h-6 w-48" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              aria-hidden
              className={`aspect-[4/3] rounded-xl bg-slate-200 ${index > 1 ? "hidden sm:block" : ""} ${index > 2 ? "sm:hidden lg:block" : ""}`}
            />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
