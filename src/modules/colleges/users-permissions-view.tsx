"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { AnchoredMenu } from "@/components/ui/anchored-menu";
import { StatCard } from "@/components/ui/stat-card";
import {
  createCollegeUser,
  deleteCollegeUser,
  listCollegeUsers,
  updateCollegeUser,
  type CollegeUserRecord,
  type CollegeUserSummary,
} from "@/lib/api/college-users";
import { handleFormApiError, handleGlobalApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";
import {
  COLLEGE_USER_DEPARTMENTS,
  COLLEGE_USER_ROLE_HINTS,
  COLLEGE_USER_ROLES,
  createCollegeUserSchema,
} from "@/shared/validation/college-user.validation";

import type { CollegeDetail } from "./types";
import { UserRoleBadges } from "./user-role-badge";
import { formatLastLogin, userAvatarHue, userInitials, USERS_PAGE_SIZE } from "./users-data";

const EMPTY_SUMMARY: CollegeUserSummary = {
  total: 0,
  active: 0,
  inactive: 0,
  roleCount: 0,
  departmentCount: 0,
};

function pageNumbers(current: number, total: number) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];

  for (let index = 0; index < sorted.length; index += 1) {
    const page = sorted[index];
    const prev = sorted[index - 1];
    if (prev !== undefined && page - prev > 1) result.push("ellipsis");
    result.push(page);
  }

  return result;
}

type UsersPermissionsViewProps = {
  college: CollegeDetail;
};

export function UsersPermissionsView({ college }: UsersPermissionsViewProps) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<CollegeUserRecord[]>([]);
  const [summary, setSummary] = useState<CollegeUserSummary>(EMPTY_SUMMARY);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<string[]>([COLLEGE_USER_ROLES[0]]);
  const [department, setDepartment] = useState<string>(COLLEGE_USER_DEPARTMENTS[0]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listCollegeUsers(college.id, {
        page,
        pageSize: USERS_PAGE_SIZE,
      });
      setRows(response.data);
      setSummary(response.summary);
      setTotal(response.meta.total);
      setTotalPages(response.meta.totalPages);
    } catch (error) {
      handleGlobalApiError(error, "Could not load users");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [college.id, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const safePage = Math.min(page, totalPages);
  const pageStart = total === 0 ? 0 : (safePage - 1) * USERS_PAGE_SIZE;
  const allOnPageSelected = rows.length > 0 && rows.every((row) => selected.has(row.id));
  const pages = pageNumbers(safePage, totalPages);

  const stats = [
    {
      label: "Total Users",
      value: String(summary.total),
      hint: `${summary.inactive} inactive`,
      icon: Users,
      tone: "blue" as const,
    },
    {
      label: "Active Users",
      value: String(summary.active),
      hint: "Can access this college",
      icon: UserCheck,
      tone: "green" as const,
    },
    {
      label: "Roles",
      value: String(summary.roleCount),
      hint: "Assigned on this college",
      icon: ShieldCheck,
      tone: "blue" as const,
    },
    {
      label: "Departments",
      value: String(summary.departmentCount),
      hint: "Access groups",
      icon: Building2,
      tone: "red" as const,
    },
  ];

  function resetForm() {
    setFullName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setRoles([COLLEGE_USER_ROLES[0]]);
    setDepartment(COLLEGE_USER_DEPARTMENTS[0]);
    setFieldErrors({});
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createCollegeUserSchema.safeParse({
      fullName,
      email,
      username,
      password,
      roles,
      department,
    });
    if (!parsed.success) {
      const next: FieldErrorsState = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setCreating(true);
    try {
      await createCollegeUser(college.id, parsed.data);
      toastSuccess("User created with login credentials");
      resetForm();
      setPage(1);
      if (page === 1) await loadUsers();
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not create user",
      });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[12px] text-slate-400">{college.name} / Users & Permissions</p>
          <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">
            Users & Permissions
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Manage institution users, roles, and access permissions.
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0 self-start overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[12px] font-medium text-slate-500">
                  <th className="w-10 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={() => {
                        setSelected((prev) => {
                          const next = new Set(prev);
                          if (allOnPageSelected) rows.forEach((row) => next.delete(row.id));
                          else rows.forEach((row) => next.add(row.id));
                          return next;
                        });
                      }}
                      aria-label="Select all users on page"
                      className="h-3.5 w-3.5 rounded border-slate-300"
                    />
                  </th>
                  <th className="min-w-[180px] px-3 py-2">Name</th>
                  <th className="min-w-[140px] px-3 py-2">Roles</th>
                  <th className="min-w-[100px] px-3 py-2">Department</th>
                  <th className="min-w-[80px] px-3 py-2">Status</th>
                  <th className="min-w-[140px] px-3 py-2">Last Login</th>
                  <th className="w-12 px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-[12.5px] text-slate-500">
                      Loading users…
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-[12.5px] text-slate-500">
                      No users for this college yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={selected.has(user.id)}
                          onChange={() =>
                            setSelected((prev) => {
                              const next = new Set(prev);
                              if (next.has(user.id)) next.delete(user.id);
                              else next.add(user.id);
                              return next;
                            })
                          }
                          aria-label={`Select ${user.fullName}`}
                          className="h-3.5 w-3.5 rounded border-slate-300"
                        />
                      </td>
                      <td className="max-w-[220px] px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                            style={{ backgroundColor: `hsl(${userAvatarHue(user.id)} 55% 42%)` }}
                          >
                            {userInitials(user.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{user.fullName}</p>
                            <p className="truncate text-[11.5px] text-slate-400">
                              {user.username ? `@${user.username} · ` : ""}
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <UserRoleBadges roles={user.roles?.length ? user.roles : [user.role]} />
                      </td>
                      <td className="max-w-[140px] truncate px-3 py-2 text-slate-600">{user.department}</td>
                      <td className="px-3 py-2">
                        <UserStatusPill status={user.status === "inactive" ? "inactive" : "active"} />
                      </td>
                      <td className="px-3 py-2 text-slate-600">{formatLastLogin(user.lastLoginAt)}</td>
                      <td className="px-3 py-2">
                        <UserRowActions
                          user={user}
                          tenantId={college.id}
                          onChanged={loadUsers}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="text-[12px] text-slate-500">
              {total === 0
                ? "Showing 0 users"
                : `Showing ${pageStart + 1} to ${Math.min(pageStart + rows.length, total)} of ${total} users`}
            </p>
            <div className="flex items-center gap-1">
              <PaginationButton
                disabled={safePage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </PaginationButton>
              {pages.map((item, index) =>
                item === "ellipsis" ? (
                  <span key={`ellipsis-${index}`} className="px-1 text-slate-400">…</span>
                ) : (
                  <PaginationButton
                    key={item}
                    active={item === safePage}
                    onClick={() => setPage(item)}
                  >
                    {item}
                  </PaginationButton>
                ),
              )}
              <PaginationButton
                disabled={safePage >= totalPages}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </PaginationButton>
            </div>
          </div>
        </section>

        <aside className="min-w-0 space-y-4 xl:min-w-[320px] xl:max-w-[320px] xl:shrink-0">
          <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add New User
            </h3>
            <form className="mt-4 space-y-3" onSubmit={handleCreate}>
              <FormField
                label="Full Name"
                required
                value={fullName}
                error={fieldErrors.fullName}
                onChange={setFullName}
              />
              <FormField
                label="Email Address"
                required
                type="email"
                value={email}
                error={fieldErrors.email}
                onChange={setEmail}
              />
              <FormField
                label="Username"
                required
                value={username}
                error={fieldErrors.username}
                onChange={setUsername}
                autoComplete="off"
              />
              <FormField
                label="Password"
                required
                type="password"
                value={password}
                error={fieldErrors.password}
                onChange={setPassword}
                autoComplete="new-password"
              />
              <RoleCheckboxes value={roles} onChange={setRoles} error={fieldErrors.roles} />
              <label className="block">
                <span className="text-[12px] font-medium text-slate-700">Department</span>
                <select
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-[12.5px]"
                >
                  {COLLEGE_USER_DEPARTMENTS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <p className="text-[11px] text-slate-400">
                Share the username and password with the user directly. Passwords are stored securely
                and are not shown again after creation.
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-9 flex-1 rounded-lg border border-slate-200 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-9 flex-1 rounded-lg bg-sidebar text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {creating ? "Creating…" : "Create User"}
                </button>
              </div>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}

function UserRowActions({
  user,
  tenantId,
  onChanged,
}: {
  user: CollegeUserRecord;
  tenantId: string;
  onChanged: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingRoles, setEditingRoles] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { confirm } = useAppDialog();
  const nextStatus = user.status === "active" ? "inactive" : "active";

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      setOpen(false);
      await onChanged();
    } catch (error) {
      handleGlobalApiError(error, "Could not update user");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
        aria-label={`Actions for ${user.fullName}`}
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <AnchoredMenu open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} menuWidth={160}>
        <button
          type="button"
          className="block w-full px-3 py-1.5 text-left text-[12px] text-slate-700 hover:bg-slate-50"
          onClick={() => {
            setOpen(false);
            setEditingRoles(true);
          }}
        >
          Edit roles
        </button>
        <button
          type="button"
          className="block w-full px-3 py-1.5 text-left text-[12px] text-slate-700 hover:bg-slate-50"
          onClick={() =>
            run(async () => {
              await updateCollegeUser(tenantId, user.id, { status: nextStatus });
              toastSuccess(nextStatus === "active" ? "User activated" : "User set to inactive");
            })
          }
        >
          {nextStatus === "active" ? "Set active" : "Set inactive"}
        </button>
        <button
          type="button"
          className="block w-full px-3 py-1.5 text-left text-[12px] text-red-600 hover:bg-red-50"
          onClick={() => {
            setOpen(false);
            void (async () => {
              const accepted = await confirm({
                title: "Remove user",
                message: `Remove ${user.fullName} from this college?`,
                confirmLabel: "Remove",
                tone: "danger",
              });
              if (!accepted) return;
              await run(async () => {
                await deleteCollegeUser(tenantId, user.id);
                toastSuccess("User removed");
              });
            })();
          }}
        >
          Remove
        </button>
      </AnchoredMenu>
      {editingRoles ? (
        <EditRolesDialog
          user={user}
          tenantId={tenantId}
          onClose={() => setEditingRoles(false)}
          onSaved={onChanged}
        />
      ) : null}
    </>
  );
}

/** Pick one or more roles; the user gets every permission they include. */
function RoleCheckboxes({
  value,
  onChange,
  error,
}: {
  value: readonly string[];
  onChange: (roles: string[]) => void;
  error?: string;
}) {
  function toggle(role: string) {
    const next = value.includes(role) ? value.filter((item) => item !== role) : [...value, role];
    onChange(COLLEGE_USER_ROLES.filter((item) => next.includes(item)));
  }

  return (
    <fieldset>
      <legend className="text-[12px] font-medium text-slate-700">
        Roles<span className="text-red-500"> *</span>
        <span className="ml-1 font-normal text-slate-400">(choose one or more)</span>
      </legend>
      <div className={cn("mt-1.5 space-y-1 rounded-lg border p-2", error ? "border-red-300" : "border-slate-200")}>
        {COLLEGE_USER_ROLES.map((role) => (
          <label
            key={role}
            className="flex cursor-pointer items-start gap-2 rounded-md px-1.5 py-1 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              checked={value.includes(role)}
              onChange={() => toggle(role)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300"
            />
            <span className="min-w-0">
              <span className="block text-[12.5px] font-medium text-slate-800">{role}</span>
              <span className="block text-[11px] text-slate-500">{COLLEGE_USER_ROLE_HINTS[role]}</span>
            </span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </fieldset>
  );
}

function EditRolesDialog({
  user,
  tenantId,
  onClose,
  onSaved,
}: {
  user: CollegeUserRecord;
  tenantId: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [roles, setRoles] = useState<string[]>(user.roles?.length ? user.roles : [user.role]);
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (roles.length === 0) {
      setError("Choose at least one role");
      return;
    }
    setSaving(true);
    try {
      await updateCollegeUser(tenantId, user.id, { roles });
      toastSuccess("Roles updated");
      onClose();
      await onSaved();
    } catch (saveError) {
      handleGlobalApiError(saveError, "Could not update roles");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`edit-roles-${user.id}`}
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form onSubmit={save} className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <h3 id={`edit-roles-${user.id}`} className="text-[15px] font-semibold text-slate-900">
          Edit roles
        </h3>
        <p className="mt-0.5 text-[12px] text-slate-500">{user.fullName}</p>
        <div className="mt-4">
          <RoleCheckboxes
            value={roles}
            onChange={(next) => {
              setRoles(next);
              setError(undefined);
            }}
            error={error}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          The change applies the next time the user opens a page.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-9 flex-1 rounded-lg border border-slate-200 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 flex-1 rounded-lg bg-sidebar text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save roles"}
          </button>
        </div>
      </form>
    </div>
  );
}

function UserStatusPill({ status }: { status: "active" | "inactive" }) {
  const isActive = status === "active";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
        isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
      )}
    >
      {isActive ? <Check className="h-3 w-3" strokeWidth={2.2} /> : <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function FormField({
  label,
  required,
  type = "text",
  value,
  error,
  onChange,
  autoComplete,
}: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "mt-1.5 h-9 w-full rounded-lg border px-2.5 text-[12.5px] outline-none focus:border-slate-300",
          error ? "border-red-300" : "border-slate-200",
        )}
      />
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </label>
  );
}

function PaginationButton({
  children,
  onClick,
  disabled,
  active,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
  "aria-label"?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[12.5px] font-medium",
        active ? "bg-sidebar text-white" : "text-slate-600 hover:bg-slate-100",
        disabled && "pointer-events-none opacity-40",
      )}
    >
      {children}
    </button>
  );
}
