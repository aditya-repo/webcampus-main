import type { PublishedStaffMemberV1 } from "@/lib/platform/v1/site-config";

function initials(name: string) {
  return name
    .replace(/^(dr|prof|mr|mrs|ms|shri|smt)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Staff from the college's Faculty directory, grouped by department. */
export function StaffListV1({
  members,
  kind,
}: {
  members: PublishedStaffMemberV1[];
  kind: "teaching" | "non-teaching";
}) {
  if (members.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
        The {kind === "teaching" ? "teaching" : "non-teaching"} staff list will appear here soon.
      </p>
    );
  }

  const departments = new Map<string, PublishedStaffMemberV1[]>();
  for (const member of members) {
    const key = member.department || "Staff";
    departments.set(key, [...(departments.get(key) ?? []), member]);
  }

  return (
    <div className="space-y-10">
      {[...departments].map(([department, people]) => (
        <section key={department} aria-labelledby={`staff-${kind}-${department}`}>
          {departments.size > 1 ? (
            <h2
              id={`staff-${kind}-${department}`}
              className="mb-4 text-lg font-semibold text-[var(--college-primary)]"
            >
              {department}
            </h2>
          ) : null}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((member) => (
              <li
                key={member.id}
                className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                {member.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- media library URLs on the college's storage
                  <img
                    src={member.photoUrl}
                    alt=""
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold text-slate-500"
                  >
                    {initials(member.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{member.name}</p>
                  <p className="text-sm text-[var(--college-primary)]">{member.designation}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {[member.subject, departments.size > 1 ? null : member.department].filter(Boolean).join(" · ")}
                  </p>
                  {member.qualification ? (
                    <p className="mt-0.5 text-xs text-slate-500">{member.qualification}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
