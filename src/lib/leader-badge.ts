import type { LEADER_BADGE_COLORS } from "@/shared/validation/homepage-sections.validation";

export type LeaderBadgeColor = (typeof LEADER_BADGE_COLORS)[number];

/** Role badge colours, shared by the Leadership editor and the public section. */
export const LEADER_BADGE_CLASS: Record<LeaderBadgeColor, string> = {
  primary: "bg-[var(--college-primary,#0B3D91)] text-white",
  red: "bg-red-600 text-white",
  amber: "bg-amber-400 text-slate-900",
  green: "bg-emerald-600 text-white",
  cyan: "bg-cyan-400 text-slate-900",
  blue: "bg-blue-600 text-white",
  violet: "bg-violet-600 text-white",
  dark: "bg-slate-900 text-white",
};

export const LEADER_BADGE_LABEL: Record<LeaderBadgeColor, string> = {
  primary: "College colour",
  red: "Red",
  amber: "Amber",
  green: "Green",
  cyan: "Cyan",
  blue: "Blue",
  violet: "Violet",
  dark: "Dark",
};

export function leaderBadgeClass(color: string | null | undefined) {
  return LEADER_BADGE_CLASS[(color ?? "primary") as LeaderBadgeColor] ?? LEADER_BADGE_CLASS.primary;
}
