import { LogOut, VenetianMask } from "lucide-react";

/**
 * Shown on every dashboard page while a platform admin impersonates: a green
 * border around the window and a small pill to exit, which ends the session.
 * The full details (who, as whom, until when) are in the pill's tooltip.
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
        title={`Impersonating ${collegeName} as ${impersonator}. The session ends by ${endsAt}.`}
        className="fixed bottom-3 left-1/2 z-[101] flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-emerald-600 py-1 pr-1 pl-2.5 text-[12px] text-white shadow-lg"
      >
        <VenetianMask className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="sr-only">Impersonating</span>
        <strong className="max-w-[14rem] truncate font-semibold">{collegeName}</strong>
        <span className="shrink-0 text-white/80">
          <span className="sr-only">as {impersonator}, ends by </span>
          <span aria-hidden>· </span>
          {endsAt}
        </span>
        <form action="/api/college-auth/sign-out" method="post" className="shrink-0">
          <button
            type="submit"
            aria-label="Exit impersonation"
            className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <LogOut className="h-3 w-3" aria-hidden />
            Exit
          </button>
        </form>
      </div>
    </>
  );
}
