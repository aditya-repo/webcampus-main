"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { patchHomepageSections } from "@/lib/api/homepage-sections";
import {
  NoticeLinkTargetField,
  type NoticeLinkTargetValue,
} from "@/components/media/notice-link-target-field";
import { cn } from "@/lib/cn";
import { formatNoticeLinkTargetLabel } from "@/lib/media/tenant-media-space";
import { stampNoticePublishedAt } from "@/lib/notice-published-at";
import { toastSuccess } from "@/lib/toast";
import { zodFieldErrorsToState } from "@/lib/validation/zod-form-errors";
import {
  noticeItemSchema,
  noticeUpdatesSchema,
  type NoticeUpdatesInput,
} from "@/shared/validation/homepage-sections.validation";

import { AdminEditDialog, AdminMetaBar, MetaField } from "./admin-edit-dialog";
import { AdminSectionCard } from "./admin-section-card";

type NoticeUpdatesSectionProps = {
  tenantId: string;
  initial: NoticeUpdatesInput;
};

type NoticeItem = NoticeUpdatesInput["items"][number];

type ModalState =
  | { kind: "section" }
  | { kind: "item"; itemId: string }
  | { kind: "create" }
  | null;

const NOTICES_PAGE_SIZE = 5;

function newNoticeId() {
  return `notice-${Date.now().toString(36)}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDisplayDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return iso;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function normalizeNotices(input: NoticeUpdatesInput): NoticeUpdatesInput {
  return {
    ...input,
    items: input.items.map((item, index) => {
      const linkKind = item.linkKind === "document" ? "document" : "url";
      return {
        ...item,
        adNo: item.adNo?.trim() || `AD-${String(index + 1).padStart(3, "0")}`,
        linkKind,
        href: item.href ?? (linkKind === "url" ? "#" : ""),
        mediaId: item.mediaId ?? null,
        mediaFileName: item.mediaFileName ?? null,
      };
    }),
  };
}

function nextAdNo(items: NoticeItem[]): string {
  let max = 0;
  for (const item of items) {
    const match = /^AD-(\d+)$/i.exec(item.adNo);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `AD-${String(max + 1).padStart(3, "0")}`;
}

function duplicateAdNoMessage(items: NoticeItem[]): string | null {
  const seen = new Set<string>();
  for (const item of items) {
    const key = item.adNo.trim().toUpperCase();
    if (seen.has(key)) return "Each notice must have a unique ad no.";
    seen.add(key);
  }
  return null;
}

function pageNumbers(current: number, total: number) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  for (let index = 0; index < sorted.length; index += 1) {
    const page = sorted[index];
    if (index > 0 && page - sorted[index - 1] > 1) result.push("ellipsis");
    result.push(page);
  }
  return result;
}

function defaultNewNotice(items: NoticeItem[]): NoticeItem {
  return {
    id: newNoticeId(),
    adNo: nextAdNo(items),
    title: "",
    date: todayIso(),
    linkKind: "url",
    href: "#",
    mediaId: null,
    mediaFileName: null,
    isNew: false,
  };
}

function linkTargetFromItem(item: NoticeItem): NoticeLinkTargetValue {
  return {
    linkKind: item.linkKind === "document" ? "document" : "url",
    href: item.href ?? "",
    mediaId: item.mediaId ?? null,
    mediaFileName: item.mediaFileName ?? null,
  };
}

export function NoticeUpdatesSection({ tenantId, initial }: NoticeUpdatesSectionProps) {
  const router = useRouter();
  const { confirm } = useAppDialog();
  const [data, setData] = useState(() => normalizeNotices(initial));
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<ModalState>(null);
  const [sectionDraft, setSectionDraft] = useState({
    sectionTitle: initial.sectionTitle,
    viewAllLabel: initial.viewAllLabel,
    viewAllHref: initial.viewAllHref,
  });
  const [itemDraft, setItemDraft] = useState<NoticeItem>(() => defaultNewNotice(initial.items));
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [saving, setSaving] = useState(false);

  // Fresh notices from the server (after router.refresh()) replace the list.
  const [shownInitial, setShownInitial] = useState(initial);
  if (shownInitial !== initial) {
    setShownInitial(initial);
    setData(normalizeNotices(initial));
  }

  const totalNotices = data.items.length;
  const totalPages = Math.max(1, Math.ceil(totalNotices / NOTICES_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = totalNotices === 0 ? 0 : (safePage - 1) * NOTICES_PAGE_SIZE;
  const pageItems = useMemo(
    () => data.items.slice(pageStart, pageStart + NOTICES_PAGE_SIZE),
    [data.items, pageStart],
  );
  const pages = useMemo(() => pageNumbers(safePage, totalPages), [safePage, totalPages]);

  function closeModal() {
    if (saving) return;
    setModal(null);
    setFieldErrors({});
  }

  function openSectionEdit() {
    setSectionDraft({
      sectionTitle: data.sectionTitle,
      viewAllLabel: data.viewAllLabel,
      viewAllHref: data.viewAllHref,
    });
    setFieldErrors({});
    setModal({ kind: "section" });
  }

  function openItemEdit(itemId: string) {
    const item = data.items.find((entry) => entry.id === itemId);
    if (!item) return;
    setItemDraft({ ...item });
    setFieldErrors({});
    setModal({ kind: "item", itemId });
  }

  function openCreate() {
    setItemDraft(defaultNewNotice(data.items));
    setFieldErrors({});
    setModal({ kind: "create" });
  }

  async function persist(next: NoticeUpdatesInput) {
    const stamped = stampNoticePublishedAt(next, data);
    const parsed = noticeUpdatesSchema.safeParse(stamped);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrorsToState(parsed.error));
      return false;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await patchHomepageSections({ noticeUpdates: parsed.data });
      setData(parsed.data);
      toastSuccess("Notice updates saved");
      setModal(null);
      router.refresh();
      return true;
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not save notices",
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveSection() {
    await persist({
      ...data,
      ...sectionDraft,
    });
  }

  async function saveItem() {
    const parsedItem = noticeItemSchema.safeParse(itemDraft);
    if (!parsedItem.success) {
      setFieldErrors(zodFieldErrorsToState(parsedItem.error));
      return;
    }
    const item = parsedItem.data;
    let items: NoticeItem[];
    if (modal?.kind === "create") {
      items = [...data.items, item];
    } else if (modal?.kind === "item") {
      items = data.items.map((entry) => (entry.id === item.id ? item : entry));
    } else {
      return;
    }
    const duplicateMessage = duplicateAdNoMessage(items);
    if (duplicateMessage) {
      setFieldErrors({ adNo: duplicateMessage });
      return;
    }
    await persist({ ...data, items });
  }

  async function deleteItem(itemId: string) {
    const item = data.items.find((entry) => entry.id === itemId);
    if (!item) return;
    const ok = await confirm({
      title: "Remove notice",
      message: `Remove “${item.title}” from the homepage list?`,
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    await persist({
      ...data,
      items: data.items.filter((entry) => entry.id !== itemId),
    });
  }

  const modalTitle =
    modal?.kind === "section"
      ? "Edit section settings"
      : modal?.kind === "create"
        ? "Add notice"
        : "Edit notice";

  return (
    <>
      <AdminSectionCard
        className="h-full min-w-0"
        title="Notice update"
        description="Items shown in the homepage Notice Update panel."
        headerAside={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add notice
          </button>
        }
      >
        <AdminMetaBar>
          <div className="grid w-full grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
            <MetaField label="Section title" value={data.sectionTitle} />
            <MetaField label="View all label" value={data.viewAllLabel} />
            <MetaField label="View all link" value={data.viewAllHref} />
            <button
              type="button"
              onClick={openSectionEdit}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center justify-self-start rounded-lg text-slate-500 hover:bg-white hover:text-slate-800 sm:justify-self-end"
              aria-label="Edit section settings"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </AdminMetaBar>

        <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="w-[72px] px-3 py-2.5 font-semibold">Ad no.</th>
                  <th className="px-3 py-2.5 font-semibold">Title</th>
                  <th className="w-[110px] px-3 py-2.5 font-semibold">Date</th>
                  <th className="px-3 py-2.5 font-semibold">Link</th>
                  <th className="w-16 px-3 py-2.5 text-center font-semibold">New</th>
                  <th className="w-[72px] px-2 py-2.5 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {totalNotices === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-[12.5px] text-slate-500">
                      No notices yet. Use Add notice to create one.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-3 py-2.5 font-mono text-[11.5px] font-semibold text-slate-700">
                        {item.adNo}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{item.title}</td>
                      <td className="px-3 py-2.5 text-slate-600">{formatDisplayDate(item.date)}</td>
                      <td className="max-w-[140px] truncate px-3 py-2.5 text-slate-600" title={formatNoticeLinkTargetLabel(item)}>
                        {item.linkKind === "document" ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                              Doc
                            </span>
                            <span className="truncate">{formatNoticeLinkTargetLabel(item)}</span>
                          </span>
                        ) : (
                          item.href
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {item.isNew ? "Yes" : "—"}
                      </td>
                      <td className="px-2 py-2.5">
                        <div className="flex items-center justify-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openItemEdit(item.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                            aria-label={`Edit notice ${item.adNo}`}
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteItem(item.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-50 hover:text-red-600"
                            aria-label={`Remove notice ${item.adNo}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalNotices > 0 ? (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <p className="text-[12px] text-slate-500">
                {`Showing ${pageStart + 1} to ${Math.min(pageStart + pageItems.length, totalNotices)} of ${totalNotices} notices`}
              </p>
              <div className="flex items-center gap-1">
                <NoticePaginationButton
                  disabled={safePage <= 1}
                  onClick={() => setPage(Math.max(1, safePage - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </NoticePaginationButton>
                {pages.map((item, index) =>
                  item === "ellipsis" ? (
                    <span key={`ellipsis-${index}`} className="px-1 text-slate-400">
                      …
                    </span>
                  ) : (
                    <NoticePaginationButton
                      key={item}
                      active={item === safePage}
                      onClick={() => setPage(item)}
                    >
                      {item}
                    </NoticePaginationButton>
                  ),
                )}
                <NoticePaginationButton
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </NoticePaginationButton>
              </div>
            </div>
          ) : null}
        </div>
      </AdminSectionCard>

      <AdminEditDialog
        open={modal !== null}
        title={modalTitle}
        description={
          modal?.kind === "section"
            ? "Section title and view-all link for the notice panel."
            : "Update this notice item on the homepage."
        }
        onClose={closeModal}
      >
        {modal?.kind === "section" ? (
          <div className="space-y-3">
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Section title</span>
              <input
                value={sectionDraft.sectionTitle}
                onChange={(event) =>
                  setSectionDraft((current) => ({ ...current, sectionTitle: event.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">View all label</span>
              <input
                value={sectionDraft.viewAllLabel}
                onChange={(event) =>
                  setSectionDraft((current) => ({ ...current, viewAllLabel: event.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">View all link</span>
              <input
                value={sectionDraft.viewAllHref}
                onChange={(event) =>
                  setSectionDraft((current) => ({ ...current, viewAllHref: event.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Ad no.</span>
              <input
                value={itemDraft.adNo}
                onChange={(event) =>
                  setItemDraft((current) => ({ ...current, adNo: event.target.value.toUpperCase() }))
                }
                placeholder="AD-001"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-[13px] uppercase outline-none focus:border-slate-300"
              />
              {fieldErrors.adNo ? (
                <p className="mt-1 text-[12px] text-red-600">{fieldErrors.adNo}</p>
              ) : null}
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Title</span>
              <input
                value={itemDraft.title}
                onChange={(event) => setItemDraft((current) => ({ ...current, title: event.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
              {fieldErrors.title ? (
                <p className="mt-1 text-[12px] text-red-600">{fieldErrors.title}</p>
              ) : null}
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Date</span>
              <input
                type="date"
                value={itemDraft.date}
                onChange={(event) => setItemDraft((current) => ({ ...current, date: event.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
              {fieldErrors.date ? <p className="mt-1 text-[12px] text-red-600">{fieldErrors.date}</p> : null}
            </label>
            <NoticeLinkTargetField
              tenantId={tenantId}
              value={linkTargetFromItem(itemDraft)}
              onChange={(value) =>
                setItemDraft((current) => ({
                  ...current,
                  linkKind: value.linkKind,
                  href: value.href,
                  mediaId: value.mediaId,
                  mediaFileName: value.mediaFileName,
                }))
              }
              hrefError={fieldErrors.href}
              mediaError={fieldErrors.mediaId}
            />
            <label className="inline-flex items-center gap-2 text-[13px] text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(itemDraft.isNew)}
                onChange={(event) => setItemDraft((current) => ({ ...current, isNew: event.target.checked }))}
              />
              Mark as new
            </label>
          </div>
        )}

        {fieldErrors.items ? <p className="mt-2 text-[12px] text-red-600">{fieldErrors.items}</p> : null}

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={saving}
            onClick={closeModal}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void (modal?.kind === "section" ? saveSection() : saveItem())}
            className="inline-flex h-9 items-center rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </AdminEditDialog>
    </>
  );
}

function NoticePaginationButton({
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
