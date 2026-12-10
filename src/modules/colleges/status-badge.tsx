import { Ban, Check, Clock3 } from "lucide-react";

import { cn } from "@/lib/cn";

import type { CollegeStatus } from "./types";

const STATUS_CONFIG: Record<
  CollegeStatus,
  { label: string; className: string; icon: typeof Check }
> = {
  active: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700",
    icon: Check,
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
    icon: Clock3,
  },
  suspended: {
    label: "Suspended",
    className: "bg-red-50 text-red-700",
    icon: Ban,
  },
  archived: {
    label: "Archived",
    className: "bg-slate-100 text-slate-600",
    icon: Ban,
  },
};

type StatusBadgeProps = {
  status: CollegeStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
        config.className,
      )}
    >
      <Icon className="h-3 w-3" strokeWidth={2.2} />
      {config.label}
    </span>
  );
}
