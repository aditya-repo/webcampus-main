"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { listCollegeActivity, type CollegeActivityEvent } from "@/lib/api/college-activity";
import { getErrorMessage } from "@/lib/toast";

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export function ActivityLogView() {
  const [events, setEvents] = useState<CollegeActivityEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listCollegeActivity();
      setEvents(result.data);
    } catch (cause) {
      setEvents([]);
      setError(getErrorMessage(cause, "Could not load activity"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listCollegeActivity()
      .then((result) => {
        if (!cancelled) setEvents(result.data);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setEvents([]);
        setError(getErrorMessage(cause, "Could not load activity"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4">
        <div>
          <h1 className="text-[16px] font-semibold text-slate-900">Activity Logs</h1>
          <p className="mt-1 text-[12.5px] text-slate-500">
            Recent changes to this college website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
          Refresh
        </button>
      </div>

      {error ? <p className="px-4 py-3 text-[13px] text-red-600">{error}</p> : null}

      {events && events.length === 0 && !error ? (
        <p className="px-4 py-8 text-[13px] text-slate-500">
          No activity yet. Changes to the profile, branding, navigation, users, and files show up here.
        </p>
      ) : null}

      {events && events.length > 0 ? (
        <ul className="divide-y divide-slate-100">
          {events.map((entry) => (
            <li key={entry.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[160px_110px_minmax(0,1fr)] sm:items-center sm:gap-3">
              <time className="text-[12px] text-slate-400" dateTime={entry.at}>
                {formatWhen(entry.at)}
              </time>
              <span className="text-[12px] font-medium text-slate-700">{entry.area}</span>
              <span className="text-[13px] text-slate-800">{entry.summary}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
