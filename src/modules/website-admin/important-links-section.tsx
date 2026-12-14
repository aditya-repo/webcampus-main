"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { patchHomepageSections } from "@/lib/api/homepage-sections";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";
import { zodFieldErrorsToState } from "@/lib/validation/zod-form-errors";
import {
  importantLinkSchema,
  importantLinksSchema,
  type ImportantLinksInput,
} from "@/shared/validation/homepage-sections.validation";

import { AdminEditDialog, AdminMetaBar, MetaField } from "./admin-edit-dialog";
import { AdminSectionCard } from "./admin-section-card";

type ImportantLinksSectionProps = {
  initial: ImportantLinksInput;
};

type LinkItem = ImportantLinksInput["links"][number];

type ModalState =
  | { kind: "section" }
  | { kind: "item"; itemId: string }
  | { kind: "create" }
  | null;

type DropHint = { id: string; placement: "before" | "after" };

function reorderLinks(
  links: LinkItem[],
  sourceId: string,
  targetId: string,
  placement: "before" | "after",
): LinkItem[] | null {
  if (sourceId === targetId) return null;
  const moved = links.find((entry) => entry.id === sourceId);
  if (!moved) return null;
  const without = links.filter((entry) => entry.id !== sourceId);
  let index = without.findIndex((entry) => entry.id === targetId);
  if (index < 0) return null;
  if (placement === "after") index += 1;
  const next = [...without.slice(0, index), moved, ...without.slice(index)];
  if (next.every((item, position) => item.id === links[position]?.id)) return null;
  return next;
}

function newLinkId() {
  return `link-${Date.now().toString(36)}`;
}

const ICON_OPTIONS: LinkItem["icon"][] = ["user", "document", "calendar", "link"];

function defaultNewLink(): LinkItem {
  return { id: newLinkId(), label: "", href: "#", icon: "link" };
}

export function ImportantLinksSection({ initial }: ImportantLinksSectionProps) {
  const router = useRouter();
  const { confirm } = useAppDialog();
  const [data, setData] = useState(initial);
  const [modal, setModal] = useState<ModalState>(null);
  const [sectionTitleDraft, setSectionTitleDraft] = useState(initial.sectionTitle);
  const [itemDraft, setItemDraft] = useState<LinkItem>(defaultNewLink());
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [saving, setSaving] = useState(false);
  const [dropHint, setDropHint] = useState<DropHint | null>(null);
  const dragId = useRef<string | null>(null);
  const dropHintRef = useRef<DropHint | null>(null);
  const reorderLock = useRef(false);

  // Fresh links from the server (after router.refresh()) replace the list.
  const [shownInitial, setShownInitial] = useState(initial);
  if (shownInitial !== initial) {
    setShownInitial(initial);
    setData(initial);
  }

  function hoverDrop(targetId: string, placement: "before" | "after") {
    const sourceId = dragId.current;
    if (!sourceId || sourceId === targetId) {
      dropHintRef.current = null;
      setDropHint(null);
      return false;
    }
    const next = { id: targetId, placement };
    dropHintRef.current = next;
    setDropHint((current) =>
      current?.id === next.id && current.placement === next.placement ? current : next,
    );
    return true;
  }

  function dropOn(targetId: string) {
    const sourceId = dragId.current;
    const hint = dropHintRef.current;
    dragId.current = null;
    dropHintRef.current = null;
    setDropHint(null);
    if (saving || reorderLock.current || !sourceId || !hint || hint.id !== targetId) return;
    const nextLinks = reorderLinks(data.links, sourceId, targetId, hint.placement);
    if (!nextLinks) return;
    void commitReorder(nextLinks);
  }

  async function commitReorder(nextLinks: LinkItem[]) {
    if (reorderLock.current) return;
    reorderLock.current = true;
    const previous = data.links;
    setData((current) => ({ ...current, links: nextLinks }));
    const ok = await persist({ ...data, links: nextLinks }, { silent: true });
    if (!ok) setData((current) => ({ ...current, links: previous }));
    else toastSuccess("Link order saved");
    reorderLock.current = false;
  }

  function closeModal() {
    if (saving) return;
    setModal(null);
    setFieldErrors({});
  }

  function openSectionEdit() {
    setSectionTitleDraft(data.sectionTitle);
    setFieldErrors({});
    setModal({ kind: "section" });
  }

  function openItemEdit(itemId: string) {
    const link = data.links.find((entry) => entry.id === itemId);
    if (!link) return;
    setItemDraft({ ...link });
    setFieldErrors({});
    setModal({ kind: "item", itemId });
  }

  function openCreate() {
    setItemDraft(defaultNewLink());
    setFieldErrors({});
    setModal({ kind: "create" });
  }

  async function persist(next: ImportantLinksInput, options?: { silent?: boolean }) {
    const parsed = importantLinksSchema.safeParse(next);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrorsToState(parsed.error));
      return false;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await patchHomepageSections({ importantLinks: parsed.data });
      setData(parsed.data);
      if (!options?.silent) {
        toastSuccess("Important links saved");
        setModal(null);
      }
      router.refresh();
      return true;
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not save links",
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveSection() {
    await persist({ ...data, sectionTitle: sectionTitleDraft });
  }

  async function saveItem() {
    const parsedItem = importantLinkSchema.safeParse(itemDraft);
    if (!parsedItem.success) {
      setFieldErrors(zodFieldErrorsToState(parsedItem.error));
      return;
    }
    const link = parsedItem.data;
    let links: LinkItem[];
    if (modal?.kind === "create") {
      links = [...data.links, link];
    } else if (modal?.kind === "item") {
      links = data.links.map((entry) => (entry.id === link.id ? link : entry));
    } else {
      return;
    }
    await persist({ ...data, links });
  }

  async function deleteItem(itemId: string) {
    const link = data.links.find((entry) => entry.id === itemId);
    if (!link) return;
    const ok = await confirm({
      title: "Remove link",
      message: `Remove “${link.label}” from the homepage list?`,
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    await persist({
      ...data,
      links: data.links.filter((entry) => entry.id !== itemId),
    });
  }

  const modalTitle =
    modal?.kind === "section"
      ? "Edit section title"
      : modal?.kind === "create"
        ? "Add link"
        : "Edit link";

  return (
    <>
      <AdminSectionCard
        className="h-full min-w-0"
        title="Important links"
        description="Quick links shown beside notices on the homepage."
        headerAside={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add link
          </button>
        }
      >
        <AdminMetaBar>
          <div className="grid w-full grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <MetaField label="Section title" value={data.sectionTitle} />
            <button
              type="button"
              onClick={openSectionEdit}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center justify-self-start rounded-lg text-slate-500 hover:bg-white hover:text-slate-800 sm:justify-self-end"
              aria-label="Edit section title"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </AdminMetaBar>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[360px] border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="w-10 px-2 py-2.5" aria-label="Reorder" />
                <th className="px-3 py-2.5 font-semibold">Label</th>
                <th className="px-3 py-2.5 font-semibold">URL</th>
                <th className="w-24 px-3 py-2.5 font-semibold">Icon</th>
                <th className="w-[72px] px-2 py-2.5 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.links.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-[12.5px] text-slate-500">
                    No links yet. Use Add link to create one.
                  </td>
                </tr>
              ) : (
                data.links.map((link) => {
                  const hinted =
                    dropHint?.id === link.id
                      ? dropHint.placement === "before"
                        ? "before"
                        : "after"
                      : null;
                  return (
                  <tr
                    key={link.id}
                    className={cn(
                      "border-b border-slate-100 last:border-b-0",
                      hinted === "before" && "border-t-2 border-t-blue-500",
                      hinted === "after" && "border-b-2 border-b-blue-500",
                    )}
                    onDragOver={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      const placement =
                        event.clientY < rect.top + rect.height / 2 ? "before" : "after";
                      if (hoverDrop(link.id, placement)) event.preventDefault();
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      dropOn(link.id);
                    }}
                  >
                    <td className="px-2 py-2.5 align-middle">
                      <span
                        draggable={!saving}
                        role="button"
                        tabIndex={0}
                        aria-label={`Drag to reorder ${link.label}`}
                        className="flex h-8 w-8 cursor-grab items-center justify-center rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-600 active:cursor-grabbing"
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", link.id);
                          const row = event.currentTarget.closest("tr");
                          if (row) event.dataTransfer.setDragImage(row, 20, 16);
                          dragId.current = link.id;
                        }}
                        onDragEnd={() => {
                          dragId.current = null;
                          dropHintRef.current = null;
                          setDropHint(null);
                        }}
                      >
                        <GripVertical className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{link.label}</td>
                    <td className="max-w-[160px] truncate px-3 py-2.5 text-slate-600" title={link.href}>
                      {link.href}
                    </td>
                    <td className="px-3 py-2.5 capitalize text-slate-600">{link.icon}</td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center justify-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openItemEdit(link.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                          aria-label={`Edit link ${link.label}`}
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteItem(link.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-50 hover:text-red-600"
                          aria-label={`Remove link ${link.label}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </AdminSectionCard>

      <AdminEditDialog
        open={modal !== null}
        title={modalTitle}
        description={
          modal?.kind === "section"
            ? "Title shown above the important links list."
            : "Update this quick link on the homepage."
        }
        onClose={closeModal}
      >
        {modal?.kind === "section" ? (
          <label className="block">
            <span className="text-[12px] font-medium text-slate-700">Section title</span>
            <input
              value={sectionTitleDraft}
              onChange={(event) => setSectionTitleDraft(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
            />
          </label>
        ) : (
          <div className="space-y-3">
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Label</span>
              <input
                value={itemDraft.label}
                onChange={(event) => setItemDraft((current) => ({ ...current, label: event.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
              {fieldErrors.label ? (
                <p className="mt-1 text-[12px] text-red-600">{fieldErrors.label}</p>
              ) : null}
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">URL</span>
              <input
                value={itemDraft.href}
                onChange={(event) => setItemDraft((current) => ({ ...current, href: event.target.value }))}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
              />
              {fieldErrors.href ? <p className="mt-1 text-[12px] text-red-600">{fieldErrors.href}</p> : null}
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Icon</span>
              <select
                value={itemDraft.icon}
                onChange={(event) =>
                  setItemDraft((current) => ({
                    ...current,
                    icon: event.target.value as LinkItem["icon"],
                  }))
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] capitalize outline-none focus:border-slate-300"
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {fieldErrors.links ? <p className="mt-2 text-[12px] text-red-600">{fieldErrors.links}</p> : null}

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
