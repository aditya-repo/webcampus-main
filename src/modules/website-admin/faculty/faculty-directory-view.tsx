"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  GraduationCap,
  MoreVertical,
  Plus,
  Search,
} from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { AnchoredMenu } from "@/components/ui/anchored-menu";
import { StatCard } from "@/components/ui/stat-card";
import {
  deleteFacultyMember,
  listFacultyMembers,
  updateFacultyMember,
  type FacultyList,
  type FacultyMemberRecord,
  type FacultySummary,
} from "@/lib/api/college-faculty";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";
import type { CollegeDetail } from "@/modules/colleges/types";

import { FacultyAvatar } from "./faculty-avatar";
import { FacultyMemberDialog } from "./faculty-member-dialog";

const PAGE_SIZE = 20;

const EMPTY_SUMMARY: FacultySummary = {
  total: 0,
  published: 0,
  teaching: 0,
  nonTeaching: 0,
  departments: [],
  subjects: [],
  designations: [],
};

type LoadedPage = { key: string; list: FacultyList | null };

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function pageNumbers(current: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = [...new Set([1, total, current, current - 1, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const result: Array<number | "gap"> = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

/** "type:teaching", "department:Science" or "subject:Physics" from the filter menu. */
function parseFilter(value: string) {
  const split = value.indexOf(":");
  if (split < 0) return {};
  const kind = value.slice(0, split);
  const name = value.slice(split + 1);
  if (kind === "type") return { staffType: name === "non-teaching" ? ("non-teaching" as const) : ("teaching" as const) };
  return kind === "department" ? { department: name } : kind === "subject" ? { subject: name } : {};
}

type FacultyDirectoryViewProps = {
  college: CollegeDetail;
  canEdit: boolean;
};

export function FacultyDirectoryView({ college, canEdit }: FacultyDirectoryViewProps) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [loaded, setLoaded] = useState<LoadedPage | null>(null);
  // undefined: closed; null: adding; a record: editing.
  const [editing, setEditing] = useState<FacultyMemberRecord | null | undefined>(undefined);

  const requestKey = JSON.stringify([page, search, filter, reloadToken]);
  const loading = loaded?.key !== requestKey;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const key = JSON.stringify([page, search, filter, reloadToken]);
    listFacultyMembers({ page, pageSize: PAGE_SIZE, search, ...parseFilter(filter) })
      .then((list) => {
        if (active) setLoaded({ key, list });
      })
      .catch((error) => {
        if (!active) return;
        handleGlobalApiError(error, "Could not load the faculty directory");
        setLoaded({ key, list: null });
      });
    return () => {
      active = false;
    };
  }, [page, search, filter, reloadToken]);

  const list = loaded?.list ?? null;
  const rows = list?.data ?? [];
  const summary = list?.summary ?? EMPTY_SUMMARY;
  const total = list?.meta.total ?? 0;
  const totalPages = list?.meta.totalPages ?? 1;
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const filtered = Boolean(search || filter);

  async function reload() {
    setReloadToken((token) => token + 1);
  }

  async function afterDelete() {
    if (rows.length === 1 && page > 1) setPage(page - 1);
    await reload();
  }

  const stats = [
    { label: "Staff records", value: String(summary.total), hint: `${summary.teaching} teaching · ${summary.nonTeaching} non-teaching`, icon: GraduationCap, tone: "blue" as const },
    { label: "Shown on website", value: String(summary.published), hint: `${summary.total - summary.published} hidden`, icon: Eye, tone: "green" as const },
    { label: "Departments", value: String(summary.departments.length), hint: "Across all records", icon: Building2, tone: "violet" as const },
    { label: "Subjects", value: String(summary.subjects.length), hint: "Across all records", icon: BookOpen, tone: "amber" as const },
  ];

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] text-slate-400">{college.name} / Faculty directory</p>
          <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">Faculty Directory</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Teachers and staff records for your college website.
            {canEdit ? "" : " Your role can view these records but not change them."}
          </p>
        </div>
        {canEdit ? (
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-sidebar px-3.5 text-[12.5px] font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Add faculty member
          </button>
        ) : null}
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">Search faculty</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, subject, or qualification"
              className="h-9 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-[12.5px] outline-none focus:border-slate-400"
            />
          </label>
          <label className="flex items-center gap-2 text-[12.5px] text-slate-600">
            <span className="shrink-0">Filter:</span>
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPage(1);
              }}
              className="h-9 min-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-800"
            >
              <option value="">– All staff –</option>
              <optgroup label="Staff type">
                <option value="type:teaching">Teaching staff ({summary.teaching})</option>
                <option value="type:non-teaching">Non-teaching staff ({summary.nonTeaching})</option>
              </optgroup>
              {summary.departments.length > 0 ? (
                <optgroup label="Departments">
                  {summary.departments.map((name) => (
                    <option key={`d-${name}`} value={`department:${name}`}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {summary.subjects.length > 0 ? (
                <optgroup label="Subjects">
                  {summary.subjects.map((name) => (
                    <option key={`s-${name}`} value={`subject:${name}`}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
          </label>
        </div>

        <div className="max-w-full overflow-x-auto">
          <table className={cn("w-full min-w-[1080px] border-collapse text-left text-[13px]", loading && list && "opacity-60")}>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[12.5px] font-semibold text-slate-700">
                <th className="w-12 px-3 py-3">#</th>
                <th className="w-[72px] px-3 py-3">Photo</th>
                <th className="min-w-[170px] px-3 py-3">Name</th>
                <th className="whitespace-nowrap px-3 py-3">Staff Type</th>
                <th className="px-3 py-3">Subject</th>
                <th className="px-3 py-3">Department</th>
                <th className="px-3 py-3">Designation</th>
                <th className="px-3 py-3">Qualification</th>
                <th className="whitespace-nowrap px-3 py-3">Joining Date</th>
                <th className="whitespace-nowrap px-3 py-3">Retirement Date</th>
                <th className="px-3 py-3">Website</th>
                {canEdit ? <th className="w-12 px-3 py-3" /> : null}
              </tr>
            </thead>
            <tbody>
              {loading && !list ? (
                <MessageRow colSpan={canEdit ? 12 : 11}>Loading faculty directory…</MessageRow>
              ) : rows.length === 0 ? (
                <MessageRow colSpan={canEdit ? 12 : 11}>
                  {filtered
                    ? "No faculty members match this search or filter."
                    : canEdit
                      ? "No faculty members yet. Use “Add faculty member” to add the first one."
                      : "No faculty members yet."}
                </MessageRow>
              ) : (
                rows.map((member, index) => (
                  <tr key={member.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
                    <td className="px-3 py-3 text-slate-500">{pageStart + index + 1}</td>
                    <td className="px-3 py-2">
                      <FacultyAvatar name={member.fullName} photoUrl={member.photoUrl} />
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{member.fullName}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                      {member.staffType === "non-teaching" ? "Non-teaching" : "Teaching"}
                    </td>
                    <td className="px-3 py-3">
                      {member.subject ? (
                        <span className="inline-block whitespace-nowrap rounded-md bg-blue-600 px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          {member.subject}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-slate-700">{member.department}</td>
                    <td className="px-3 py-3">
                      <span className="inline-block whitespace-nowrap rounded-md bg-emerald-700 px-2 py-0.5 text-[11.5px] font-semibold text-white">
                        {member.designation}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{member.qualification || "—"}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{formatDate(member.joiningDate)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{formatDate(member.retirementDate)}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-block rounded-md px-2 py-0.5 text-[11px] font-medium",
                          member.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500",
                        )}
                      >
                        {member.isPublished ? "Shown" : "Hidden"}
                      </span>
                    </td>
                    {canEdit ? (
                      <td className="px-3 py-3">
                        <FacultyRowActions
                          member={member}
                          onEdit={() => setEditing(member)}
                          onChanged={reload}
                          onDeleted={afterDelete}
                        />
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-slate-500">
            {total === 0
              ? "Showing 0 records"
              : `Showing ${pageStart + 1} to ${Math.min(pageStart + rows.length, total)} of ${total} records`}
          </p>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1">
              <PageButton disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} label="Previous page">
                <ChevronLeft className="h-4 w-4" />
              </PageButton>
              {pageNumbers(currentPage, totalPages).map((item, index) =>
                item === "gap" ? (
                  <span key={`gap-${index}`} className="px-1 text-slate-400">
                    …
                  </span>
                ) : (
                  <PageButton key={item} active={item === currentPage} onClick={() => setPage(item)}>
                    {item}
                  </PageButton>
                ),
              )}
              <PageButton disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} label="Next page">
                <ChevronRight className="h-4 w-4" />
              </PageButton>
            </div>
          ) : null}
        </div>
      </section>

      {editing !== undefined ? (
        <FacultyMemberDialog
          tenantId={college.id}
          member={editing}
          summary={summary}
          onClose={() => setEditing(undefined)}
          onSaved={reload}
        />
      ) : null}
    </div>
  );
}

function FacultyRowActions({
  member,
  onEdit,
  onChanged,
  onDeleted,
}: {
  member: FacultyMemberRecord;
  onEdit: () => void;
  onChanged: () => Promise<void>;
  onDeleted: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { confirm } = useAppDialog();

  async function run(action: () => Promise<void>, after: () => Promise<void>) {
    setOpen(false);
    setBusy(true);
    try {
      await action();
      await after();
    } catch (error) {
      handleGlobalApiError(error, "Could not update the faculty member");
    } finally {
      setBusy(false);
    }
  }

  const itemClass = "block w-full px-3 py-1.5 text-left text-[12px] text-slate-700 hover:bg-slate-50";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-50"
        aria-label={`Actions for ${member.fullName}`}
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <AnchoredMenu open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} menuWidth={170}>
        <button
          type="button"
          className={itemClass}
          onClick={() => {
            setOpen(false);
            onEdit();
          }}
        >
          Edit
        </button>
        <button
          type="button"
          className={itemClass}
          onClick={() =>
            run(async () => {
              await updateFacultyMember(member.id, { isPublished: !member.isPublished });
              toastSuccess(member.isPublished ? "Hidden from the website" : "Shown on the website");
            }, onChanged)
          }
        >
          {member.isPublished ? "Hide from website" : "Show on website"}
        </button>
        <button
          type="button"
          className="block w-full px-3 py-1.5 text-left text-[12px] text-red-600 hover:bg-red-50"
          onClick={() => {
            setOpen(false);
            void (async () => {
              const accepted = await confirm({
                title: "Delete faculty member",
                message: `Delete ${member.fullName} from the faculty directory? This cannot be undone.`,
                confirmLabel: "Delete",
                tone: "danger",
              });
              if (!accepted) return;
              await run(async () => {
                await deleteFacultyMember(member.id);
                toastSuccess("Faculty member deleted");
              }, onDeleted);
            })();
          }}
        >
          Delete
        </button>
      </AnchoredMenu>
    </>
  );
}

function MessageRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-10 text-center text-[12.5px] text-slate-500">
        {children}
      </td>
    </tr>
  );
}

function PageButton({
  children,
  onClick,
  disabled,
  active,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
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
