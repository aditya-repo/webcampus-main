import { cn } from "@/lib/cn";

const ROLE_STYLES: Record<string, string> = {
  Administrator: "bg-red-50 text-red-700",
  "Website Manager": "bg-sky-50 text-sky-700",
  Admission: "bg-violet-50 text-violet-700",
  "Student Affairs": "bg-amber-50 text-amber-800",
};

/** One badge per role, for users with several roles. */
export function UserRoleBadges({ roles }: { roles: readonly string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {roles.map((role) => (
        <UserRoleBadge key={role} role={role} />
      ))}
    </span>
  );
}

export function UserRoleBadge({ role }: { role: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium",
        ROLE_STYLES[role] ?? "bg-slate-100 text-slate-600",
      )}
    >
      {role}
    </span>
  );
}
