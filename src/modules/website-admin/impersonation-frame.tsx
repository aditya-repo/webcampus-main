import { LogOut, VenetianMask } from "lucide-react";

/**
 * Shown on every dashboard page while a platform admin impersonates: a green
 * border around the window and a bar to exit, which ends the session.
 */
export function ImpersonationFrame({
  impersonator,
  collegeName,
  expiresAt,
}: {
  impersonator: string;
  collegeName: string;
  expiresAt: number;
}) {
  const endsAt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(
    expiresAt,
  );
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[100] border-[5px] border-emerald-500 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.4)]"
      />
      <div
        role="status"
        className="fixed bottom-4 left-1/2 z-[101] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center gap-x-3 gap-y-2 rounded-full bg-emerald-600 py-2 pr-2 pl-4 text-[13px] text-white shadow-lg"
      >
        <VenetianMask className="h-4 w-4 shrink-0" aria-hidden />
        <span>
          Impersonating <strong className="font-semibold">{collegeName}</strong> as {impersonator} · ends by {endsAt}
        </span>
        <form action="/api/college-auth/sign-out" method="post">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            Exit impersonation
          </button>
        </form>
      </div>
    </>
  );
}
