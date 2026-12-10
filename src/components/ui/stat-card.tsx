import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/cn";

const ICON_TONES = {
  blue: "bg-blue-50 text-blue-600",
  teal: "bg-teal-50 text-teal-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-600",
} as const;

const CHANGE_TONES = {
  emerald: "text-emerald-600",
  amber: "text-amber-600",
  red: "text-red-500",
} as const;

export type StatTone = keyof typeof ICON_TONES;

export type StatCardProps = {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone?: StatTone;
  change?: {
    value: string;
    direction?: "up" | "down";
    tone?: keyof typeof CHANGE_TONES;
  };
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
  change,
}: StatCardProps) {
  const TrendIcon = change?.direction === "down" ? TrendingDown : TrendingUp;
  const changeTone = change?.tone ?? (change?.direction === "down" ? "red" : "emerald");

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            ICON_TONES[tone],
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-medium text-slate-500">{label}</p>
            {change && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-[12px] font-semibold",
                  CHANGE_TONES[changeTone],
                )}
              >
                {change.direction !== undefined && (
                  <TrendIcon className="h-3.5 w-3.5" strokeWidth={2.2} />
                )}
                {change.value}
              </span>
            )}
          </div>
          <p className="mt-1 text-[26px] leading-none font-semibold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-[12px] text-slate-400">{hint}</p>
        </div>
      </div>
    </article>
  );
}
