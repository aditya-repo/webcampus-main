"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import {
  createCollegeSitePage,
  deleteCollegeSitePage,
  listCollegeSitePages,
  updateCollegeSitePage,
  type CollegeSitePageRecord,
} from "@/lib/api/college-site-pages";
import { handleFormApiError, handleGlobalApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastError, toastSuccess } from "@/lib/toast";
import { createCollegeSitePageSchema } from "@/shared/validation/college-site-page.validation";

import { normalizePageContent, PageContentEditor } from "./page-content-editor";
import type { CollegeDetail } from "./types";
import { PageSeoFields, pageSeoFrom, pageSeoPayload, type PageSeoValue } from "./page-seo-fields";

const PAGE_SIZE = 10;

function pageNumbers(current: number, total: number) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];

  for (let index = 0; index < sorted.length; index += 1) {
    const p = sorted[index];
    const prev = sorted[index - 1];
    if (prev !== undefined && p - prev > 1) result.push("ellipsis");
    result.push(p);
  }

  return result;
}

type PagesViewProps = {
  college: CollegeDetail;
  initialPages: CollegeSitePageRecord[];
  initialTotal: number;
  initialTotalPages: number;
};

export function PagesView({
  college,
  initialPages,
  initialTotal,
  initialTotalPages,
}: PagesViewProps) {
  const { confirm } = useAppDialog();
  const [rows, setRows] = useState(initialPages);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(initialPages[0]?.id ?? null);
  const [title, setTitle] = useState(initialPages[0]?.title ?? "");
  const [slug, setSlug] = useState(initialPages[0]?.slug ?? "/");
  const [seo, setSeo] = useState<PageSeoValue>(() => pageSeoFrom(initialPages[0] ?? {}));
  const [contentHtml, setContentHtml] = useState(initialPages[0]?.content ?? "");
  const [contentDirty, setContentDirty] = useState(false);
  const [metaDirty, setMetaDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("/");

  const selected = rows.find((row) => row.id === selectedId) ?? null;
  const skipMountFetch = useRef(true);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listCollegeSitePages(college.id, { page, pageSize: PAGE_SIZE });
      setRows(response.data);
      setTotal(response.meta.total);
      setTotalPages(response.meta.totalPages);
    } catch (error) {
      handleGlobalApiError(error, "Could not load pages");
    } finally {
      setLoading(false);
    }
  }, [college.id, page]);

  useEffect(() => {
    if (skipMountFetch.current) {
      skipMountFetch.current = false;
      return;
    }
    void loadPages();
  }, [loadPages]);

  useEffect(() => {
    if (!selected) return;
    setTitle(selected.title);
    setSlug(selected.slug);
    setSeo(pageSeoFrom(selected));
    setContentHtml(selected.content ?? "");
    setContentDirty(false);
    setMetaDirty(false);
    setFieldErrors({});
  }, [
    selectedId,
    selected?.id,
    selected?.title,
    selected?.slug,
    selected?.content,
    selected?.seoTitle,
    selected?.seoDescription,
    selected?.noIndex,
  ]);

  function selectRow(row: CollegeSitePageRecord) {
    if (metaDirty || contentDirty) {
      void confirm({
        title: "Unsaved changes",
        message: "This page has unsaved edits. Switch without saving?",
        confirmLabel: "Discard",
        tone: "danger",
      }).then((ok) => {
        if (ok) setSelectedId(row.id);
      });
      return;
    }
    setSelectedId(row.id);
  }

  async function copySlug(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toastSuccess("Path copied");
    } catch {
      toastError("Could not copy path");
    }
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setCreating(true);
    setFieldErrors({});
    try {
      const parsed = createCollegeSitePageSchema.parse({
        title: newTitle,
        slug: newSlug,
        content: null,
      });
      const created = await createCollegeSitePage(college.id, parsed);
      toastSuccess("Page created");
      setShowCreate(false);
      setNewTitle("");
      setNewSlug("/");
      setSelectedId(created.id);
      await loadPages();
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not create page",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveMeta(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFieldErrors({});
    try {
      const updated = await updateCollegeSitePage(college.id, selected.id, {
        title: title.trim(),
        slug: slug.trim(),
        ...pageSeoPayload(seo),
      });
      toastSuccess("Page details saved");
      setMetaDirty(false);
      setRows((current) => current.map((row) => (row.id === updated.id ? updated : row)));
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not save page",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveContent() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await updateCollegeSitePage(college.id, selected.id, {
        content: normalizePageContent(contentHtml),
      });
      toastSuccess("Page content saved");
      setContentDirty(false);
      setRows((current) => current.map((row) => (row.id === updated.id ? updated : row)));
    } catch (error) {
      handleGlobalApiError(error, "Could not save content");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    const ok = await confirm({
      title: "Delete page",
      message: `Delete “${selected.title}”? This cannot be undone.`,
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await deleteCollegeSitePage(college.id, selected.id);
      toastSuccess("Page deleted");
      setSelectedId(null);
      await loadPages();
    } catch (error) {
      handleGlobalApiError(error, "Could not delete page");
    }
  }

  const dirty = metaDirty || contentDirty;
  const safePage = Math.min(page, totalPages);
  const pageStart = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE;
  const pageEnd = total === 0 ? 0 : pageStart + rows.length;
  const pages = pageNumbers(safePage, totalPages);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Pages</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Standalone pages with a public URL path. Use them in the footer, notices, or anywhere
            else — they are not added to the main menu automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--college-primary,#002147)] px-3.5 text-[13px] font-medium text-white hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          New page
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-[13px] font-semibold text-slate-900">All pages</p>
            <p className="text-[12px] text-slate-500">{total} total</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-[13px]">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-14 px-4 py-2.5">Sr. no.</th>
                  <th className="px-4 py-2.5">Title</th>
                  <th className="px-4 py-2.5">Path</th>
                </tr>
              </thead>
              <tbody>
                {loading && rows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                      Loading…
                    </td>
                  </tr>
                ) : null}
                {!loading && rows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                      No pages yet. Create one to get started.
                    </td>
                  </tr>
                ) : null}
                {rows.map((row, index) => {
                  const active = row.id === selectedId;
                  const serial = (safePage - 1) * PAGE_SIZE + index + 1;
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "cursor-pointer border-b border-slate-50 transition-colors",
                        active ? "bg-blue-50/70" : "hover:bg-slate-50",
                      )}
                      onClick={() => selectRow(row)}
                    >
                      <td className="px-4 py-3 tabular-nums text-slate-500">{serial}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.title}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[12px] text-slate-600">{row.slug}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {total > 0 ? (
            <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-2.5">
              <p className="text-[11px] text-slate-500">
                Showing {pageStart + 1}–{pageEnd} of {total}
              </p>
              {totalPages > 1 ? (
                <div className="flex flex-wrap items-center gap-0.5">
                  <PagesPaginationButton
                    disabled={safePage <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </PagesPaginationButton>
                  {pages.map((item, index) =>
                    item === "ellipsis" ? (
                      <span key={`ellipsis-${index}`} className="px-0.5 text-[11px] text-slate-400">
                        …
                      </span>
                    ) : (
                      <PagesPaginationButton
                        key={item}
                        active={item === safePage}
                        onClick={() => setPage(item)}
                      >
                        {item}
                      </PagesPaginationButton>
                    ),
                  )}
                  <PagesPaginationButton
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </PagesPaginationButton>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          {showCreate ? (
            <form
              onSubmit={handleCreate}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <h2 className="text-[15px] font-semibold text-slate-900">New page</h2>
              <div className="mt-4 space-y-3">
                <label className="block text-[12px] font-medium text-slate-700">
                  Title
                  <input
                    value={newTitle}
                    onChange={(event) => setNewTitle(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                    placeholder="Privacy Policy"
                  />
                  {fieldErrors.title ? (
                    <span className="mt-1 block text-[12px] text-red-600">{fieldErrors.title}</span>
                  ) : null}
                </label>
                <label className="block text-[12px] font-medium text-slate-700">
                  Path
                  <input
                    value={newSlug}
                    onChange={(event) => setNewSlug(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-[13px]"
                    placeholder="/privacy-policy"
                  />
                  {fieldErrors.slug ? (
                    <span className="mt-1 block text-[12px] text-red-600">{fieldErrors.slug}</span>
                  ) : null}
                </label>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-[var(--college-primary,#002147)] px-3 py-2 text-[13px] font-medium text-white disabled:opacity-60"
                >
                  {creating ? "Creating…" : "Create page"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-[13px] text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          {selected ? (
            <>
              <form
                onSubmit={handleSaveMeta}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-400" />
                    <h2 className="text-[15px] font-semibold text-slate-900">Page details</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => copySlug(selected.slug)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[12px] text-slate-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy path
                    </button>
                    <a
                      href={selected.slug}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[12px] text-slate-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View live
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-[12px] text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block text-[12px] font-medium text-slate-700">
                    Title
                    <input
                      value={title}
                      onChange={(event) => {
                        setTitle(event.target.value);
                        setMetaDirty(true);
                        setFieldErrors((current) => ({ ...current, title: undefined }));
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                    />
                    {fieldErrors.title ? (
                      <span className="mt-1 block text-[12px] text-red-600">{fieldErrors.title}</span>
                    ) : null}
                  </label>
                  <label className="block text-[12px] font-medium text-slate-700">
                    Public path
                    <input
                      value={slug}
                      onChange={(event) => {
                        setSlug(event.target.value);
                        setMetaDirty(true);
                        setFieldErrors((current) => ({ ...current, slug: undefined }));
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-[13px]"
                    />
                    {fieldErrors.slug ? (
                      <span className="mt-1 block text-[12px] text-red-600">{fieldErrors.slug}</span>
                    ) : null}
                  </label>
                </div>
                <details className="mt-4 rounded-xl border border-slate-200 px-3 py-2.5" open={Boolean(seo.seoTitle || seo.seoDescription || seo.noIndex)}>
                  <summary className="cursor-pointer text-[13px] font-medium text-slate-800">
                    Search engine (SEO)
                    <span className="ml-2 text-[11.5px] font-normal text-slate-500">
                      Title and description shown in Google
                    </span>
                  </summary>
                  <div className="mt-3">
                    <PageSeoFields
                      value={seo}
                      onChange={(next) => {
                        setSeo(next);
                        setMetaDirty(true);
                        setFieldErrors((current) => ({ ...current, seoTitle: undefined, seoDescription: undefined }));
                      }}
                      fallbackTitle={`${title.trim() || selected.title} | ${college.name}`}
                      fallbackDescription="The start of this page's content."
                      path={slug.trim() || selected.slug}
                      errors={{ seoTitle: fieldErrors.seoTitle, seoDescription: fieldErrors.seoDescription }}
                    />
                  </div>
                </details>
                <button
                  type="submit"
                  disabled={saving || !metaDirty}
                  className="mt-4 rounded-lg bg-slate-900 px-3 py-2 text-[13px] font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save details"}
                </button>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h3 className="text-[14px] font-semibold text-slate-900">Page content</h3>
                    <p className="text-[12px] text-slate-500">Same editor as navigation pages.</p>
                  </div>
                  <button
                    type="button"
                    disabled={saving || !contentDirty}
                    onClick={() => void handleSaveContent()}
                    className="rounded-lg bg-[var(--college-primary,#002147)] px-3 py-1.5 text-[12px] font-medium text-white disabled:opacity-50"
                  >
                    {saving ? "Saving…" : "Save content"}
                  </button>
                </div>
                <div className="page-editor p-3">
                  <PageContentEditor
                    tenantId={college.id}
                    initialHtml={selected.content ?? ""}
                    onChange={(html) => {
                      setContentHtml(html);
                      setContentDirty(
                        normalizePageContent(html) !== normalizePageContent(selected.content ?? ""),
                      );
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center text-sm text-slate-500">
              Select a page from the table to edit its path and content.
            </div>
          )}
        </div>
      </div>

      {dirty ? (
        <p className="text-[12px] text-amber-700">You have unsaved changes on this page.</p>
      ) : null}
    </div>
  );
}

function PagesPaginationButton({
  children,
  onClick,
  disabled,
  active,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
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
        "flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-[11px] font-medium",
        active ? "bg-sidebar text-white" : "text-slate-600 hover:bg-slate-100",
        disabled && "pointer-events-none opacity-40",
      )}
    >
      {children}
    </button>
  );
}
