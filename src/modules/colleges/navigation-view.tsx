"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Copy,
  ChevronDown,
  FileText,
  GripVertical,
  Home,
  Link2,
  MoreVertical,
  Plus,
  Trash2,
} from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import {
  createNavItem,
  deleteNavItem,
  getNavItemPageContent,
  reorderNavigation,
  seedNavigation,
  updateNavItem,
  type CollegeNavItemRecord,
} from "@/lib/api/college-navigation";
import { handleFormApiError, handleGlobalApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastError, toastSuccess } from "@/lib/toast";
import {
  isHomeNavPath,
  isProtectedSystemNavPath,
  PROTECTED_SYSTEM_NAV_MESSAGE,
  reservedCollegePathMessage,
} from "@/shared/reserved-site-paths";
import type { FooterLinksInput } from "@/shared/validation/homepage-sections.validation";

import { FooterLinksEditor } from "./footer-links-editor";

import { NavIconPicker } from "./nav-icon-picker";
import { findNavItem, mergeNavTreeContent, patchNavItemContent } from "./navigation-data";
import { normalizePageContent, PageContentEditor } from "./page-content-editor";
import type { CollegeDetail } from "./types";
import { PageSeoFields, pageSeoFrom, pageSeoPayload, type PageSeoValue } from "./page-seo-fields";

const EDIT_TABS = ["General", "SEO"] as const;

type NavigationViewProps = {
  college: CollegeDetail;
  initialItems: CollegeNavItemRecord[];
  initialFooterLinks: FooterLinksInput | null;
};

function dropdownIds(items: CollegeNavItemRecord[]): string[] {
  return items.flatMap((item) =>
    item.children.length > 0 ? [item.id, ...dropdownIds(item.children)] : [],
  );
}

type DropHint = { id: string; placement: "before" | "after" };

function findLevel(
  list: CollegeNavItemRecord[],
  id: string,
  parentId: string | null = null,
): { parentId: string | null; siblings: CollegeNavItemRecord[] } | null {
  if (list.some((item) => item.id === id)) return { parentId, siblings: list };
  for (const item of list) {
    const found = findLevel(item.children, id, item.id);
    if (found) return found;
  }
  return null;
}

function replaceLevel(
  list: CollegeNavItemRecord[],
  parentId: string | null,
  next: CollegeNavItemRecord[],
): CollegeNavItemRecord[] {
  if (parentId === null) return next;
  return list.map((item) =>
    item.id === parentId
      ? { ...item, children: next }
      : { ...item, children: replaceLevel(item.children, parentId, next) },
  );
}

export function NavigationView({ college, initialItems, initialFooterLinks }: NavigationViewProps) {
  const { confirm } = useAppDialog();
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(initialItems[0]?.id ?? null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(dropdownIds(initialItems)),
  );
  const [activeEditTab, setActiveEditTab] = useState<(typeof EDIT_TABS)[number]>("General");
  const [menuLabel, setMenuLabel] = useState(initialItems[0]?.label ?? "");
  const [slug, setSlug] = useState(initialItems[0]?.slug ?? "/");
  const [menuType, setMenuType] = useState<CollegeNavItemRecord["itemType"]>(
    initialItems[0]?.itemType ?? "page",
  );
  const [displayOrder, setDisplayOrder] = useState(initialItems[0]?.displayOrder ?? 1);
  const [openInNewTab, setOpenInNewTab] = useState(initialItems[0]?.openInNewTab ?? false);
  const [icon, setIcon] = useState<string | null>(initialItems[0]?.icon ?? null);
  const [showIcon, setShowIcon] = useState(initialItems[0]?.showIcon ?? false);
  const [visibility, setVisibility] = useState<CollegeNavItemRecord["visibility"]>(
    initialItems[0]?.visibility ?? "show",
  );
  const [seo, setSeo] = useState<PageSeoValue>(() => pageSeoFrom(initialItems[0] ?? {}));
  const [saving, setSaving] = useState(false);
  const [contentHtml, setContentHtml] = useState(initialItems[0]?.content ?? "");
  const [contentDirty, setContentDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [dropHint, setDropHint] = useState<DropHint | null>(null);
  const dragId = useRef<string | null>(null);
  const dropHintRef = useRef<DropHint | null>(null);
  const reorderLock = useRef(false);
  const itemsRef = useRef(initialItems);
  const reorderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingReorder = useRef<{ parentId: string | null; orderedIds: string[] } | null>(null);
  const contentLoadId = useRef(0);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  function sameLevel(sourceId: string, targetId: string) {
    const source = findLevel(items, sourceId);
    const target = findLevel(items, targetId);
    return Boolean(source && target && source.parentId === target.parentId);
  }

  function commitOrder(parentId: string | null, nextSiblings: CollegeNavItemRecord[]) {
    const pinned =
      parentId === null
        ? (() => {
            const home = nextSiblings.find((item) => isHomeNavPath(item.slug));
            return home
              ? [home, ...nextSiblings.filter((item) => item.id !== home.id)]
              : nextSiblings;
          })()
        : nextSiblings;
    const ordered = pinned.map((item, index) => ({
      ...item,
      displayOrder: index + 1,
    }));
    setItems(replaceLevel(itemsRef.current, parentId, ordered));

    pendingReorder.current = {
      parentId,
      orderedIds: ordered.map((item) => item.id),
    };
    if (reorderTimer.current) clearTimeout(reorderTimer.current);
    reorderTimer.current = setTimeout(() => {
      reorderTimer.current = null;
      const payload = pendingReorder.current;
      pendingReorder.current = null;
      if (!payload || reorderLock.current) return;

      reorderLock.current = true;
      const previous = itemsRef.current;
      setSaving(true);
      void reorderNavigation(college.id, payload)
        .then((document) =>
          setItems(mergeNavTreeContent(document.items, previous)),
        )
        .catch((error: unknown) => {
          setItems(previous);
          handleGlobalApiError(error, "Could not save menu order");
        })
        .finally(() => {
          reorderLock.current = false;
          setSaving(false);
        });
    }, 400);
  }

  function hoverDrop(targetId: string, placement: "before" | "after") {
    const sourceId = dragId.current;
    if (!sourceId || sourceId === targetId || !sameLevel(sourceId, targetId)) {
      dropHintRef.current = null;
      setDropHint(null);
      return false;
    }
    const level = findLevel(items, sourceId);
    if (level?.parentId === null) {
      const home = level.siblings.find((item) => isHomeNavPath(item.slug));
      if (home && sourceId === home.id) {
        dropHintRef.current = null;
        setDropHint(null);
        return false;
      }
      if (home && targetId === home.id && placement === "before") {
        dropHintRef.current = null;
        setDropHint(null);
        return false;
      }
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
    if (saving || !sourceId || !hint || hint.id !== targetId || sourceId === targetId) return;
    const level = findLevel(items, sourceId);
    if (!level || !sameLevel(sourceId, targetId)) return;
    if (level.parentId === null) {
      const home = level.siblings.find((item) => isHomeNavPath(item.slug));
      if (home && sourceId === home.id) return;
      if (home && targetId === home.id && hint.placement === "before") return;
    }
    const moved = level.siblings.find((item) => item.id === sourceId);
    if (!moved) return;
    const without = level.siblings.filter((item) => item.id !== sourceId);
    let index = without.findIndex((item) => item.id === targetId);
    if (index < 0) return;
    if (hint.placement === "after") index += 1;
    const next = [...without.slice(0, index), moved, ...without.slice(index)];
    if (next.every((item, position) => item.id === level.siblings[position]?.id)) return;
    commitOrder(level.parentId, next);
  }

  const selectedItem = useMemo(
    () => (selectedId ? findNavItem(items, selectedId) : undefined),
    [items, selectedId],
  );
  const isSelectedProtected = Boolean(
    selectedItem && isProtectedSystemNavPath(selectedItem.slug),
  );
  const isSelectedHome = Boolean(selectedItem && isHomeNavPath(selectedItem.slug));
  const slugReservedMessage = useMemo(() => {
    if (menuType === "external") return null;
    return reservedCollegePathMessage(slug, {
      allowGallery: isSelectedProtected,
      allowHome: isSelectedHome,
    });
  }, [menuType, slug, isSelectedProtected, isSelectedHome]);

  useEffect(() => {
    // The built-in gallery and menu-only items (dropdowns, outside links) have no page of their own to describe.
    if (activeEditTab === "SEO" && (isSelectedProtected || (selectedItem && selectedItem.itemType !== "page"))) {
      setActiveEditTab("General");
    }
  }, [isSelectedProtected, activeEditTab, selectedItem]);

  useEffect(() => {
    setItems(initialItems);
    setExpandedIds(new Set(dropdownIds(initialItems)));
    setSelectedId((current) => {
      if (current && findNavItem(initialItems, current)) return current;
      return initialItems[0]?.id ?? null;
    });
  }, [initialItems]);

  useEffect(() => {
    if (!selectedItem) return;
    setMenuLabel(selectedItem.label);
    setSlug(selectedItem.slug ?? "");
    setMenuType(selectedItem.itemType);
    setDisplayOrder(selectedItem.displayOrder);
    setOpenInNewTab(selectedItem.openInNewTab);
    setIcon(selectedItem.icon ?? null);
    setShowIcon(selectedItem.showIcon ?? false);
    setVisibility(selectedItem.visibility);
    setSeo(pageSeoFrom(selectedItem));
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedItem || selectedItem.itemType !== "page") return;
    if (selectedItem.content != null) return;

    const loadId = contentLoadId.current + 1;
    contentLoadId.current = loadId;
    void getNavItemPageContent(college.id, selectedItem.id)
      .then(({ content }) => {
        if (contentLoadId.current !== loadId) return;
        setItems((current) => patchNavItemContent(current, selectedItem.id, content));
        setContentHtml(content ?? "");
      })
      .catch(() => {
        /* editor stays empty until re-select */
      });
  }, [college.id, selectedItem?.id, selectedItem?.itemType, selectedItem?.content]);

  async function selectItem(item: CollegeNavItemRecord) {
    if (item.id === selectedId) return;
    if (contentDirty) {
      const leave = await confirm({
        title: "Unsaved content",
        message: "This page has unsaved content. Leave without saving?",
        confirmLabel: "Leave",
        tone: "danger",
      });
      if (!leave) return;
    }
    setSelectedId(item.id);
    setContentHtml(item.content ?? "");
    setContentDirty(false);
  }

  function applyDocument(nextItems: CollegeNavItemRecord[], focusId?: string) {
    setItems(nextItems);
    if (focusId) setSelectedId(focusId);
  }

  async function runMenuAction(
    action: () => Promise<void>,
    options?: { mapFieldErrors?: boolean },
  ) {
    setSaving(true);
    if (options?.mapFieldErrors) setFieldErrors({});
    try {
      await action();
      if (options?.mapFieldErrors) setFieldErrors({});
    } catch (error) {
      if (options?.mapFieldErrors) {
        handleFormApiError(error, {
          setFieldErrors,
          fallback: "Could not update navigation",
        });
      } else {
        handleGlobalApiError(error, "Could not update navigation");
      }
    } finally {
      setSaving(false);
    }
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const previewUrl = slug.startsWith("http")
    ? slug
    : slug.startsWith("/")
      ? slug
      : slug || "/";

  function childSlug(parent: CollegeNavItemRecord) {
    const base =
      parent.slug && parent.slug.startsWith("/")
        ? parent.slug.replace(/\/$/, "")
        : "";
    const taken = new Set(parent.children.map((child) => child.slug));
    let slug = `${base}/new-page`;
    let suffix = 2;
    while (taken.has(slug)) {
      slug = `${base}/new-page-${suffix}`;
      suffix += 1;
    }
    return slug;
  }

  function rejectReservedPath(itemType: string, value: string | null, allowHome = false) {
    if (itemType === "external") return false;
    const message = reservedCollegePathMessage(value, { allowHome });
    if (!message) return false;
    toastError(message);
    return true;
  }

  function addMenuItem(parent?: CollegeNavItemRecord | null) {
    const nextSlug = parent ? childSlug(parent) : "/new-page";
    if (rejectReservedPath("page", nextSlug)) return;
    runMenuAction(async () => {
      const document = await createNavItem(college.id, {
        label: "New page",
        itemType: "page",
        slug: nextSlug,
        parentId: parent?.id ?? null,
        visibility: "show",
        openInNewTab: false,
      });
      applyDocument(document.items, document.focusId);
      if (parent) {
        setExpandedIds((current) => new Set(current).add(parent.id));
        toastSuccess(`Page added under ${parent.label}`);
      } else {
        toastSuccess("Menu item added");
      }
    }, { mapFieldErrors: true });
  }

  function duplicateItem() {
    if (!selectedItem) return;
    const nextSlug = selectedItem.slug ? `${selectedItem.slug}-copy` : null;
    if (rejectReservedPath(selectedItem.itemType, nextSlug)) return;
    runMenuAction(async () => {
      const document = await createNavItem(college.id, {
        label: `${selectedItem.label} copy`,
        itemType: selectedItem.itemType,
        slug: nextSlug,
        parentId: selectedItem.parentId,
        content: selectedItem.content,
        visibility: selectedItem.visibility,
        openInNewTab: selectedItem.openInNewTab,
        icon: selectedItem.icon,
        showIcon: selectedItem.showIcon,
        displayOrder: selectedItem.displayOrder + 1,
      });
      applyDocument(document.items, document.focusId);
      toastSuccess("Menu item duplicated");
    });
  }

  function removeItem() {
    if (!selectedId) return;
    if (isSelectedHome) {
      toastError("Home stays first in the menu and cannot be deleted.");
      return;
    }
    if (isSelectedProtected) {
      toastError(PROTECTED_SYSTEM_NAV_MESSAGE);
      return;
    }
    runMenuAction(async () => {
      const document = await deleteNavItem(college.id, selectedId);
      setItems(document.items);
      setSelectedId(document.items[0]?.id ?? null);
      toastSuccess("Menu item removed");
    });
  }

  function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    const nextSlug = slug.trim() ? slug.trim() : null;
    if (rejectReservedPath(menuType, nextSlug, isSelectedHome)) return;
    runMenuAction(async () => {
      const document = await updateNavItem(college.id, selectedId, {
        label: menuLabel,
        itemType: menuType,
        slug: nextSlug,
        displayOrder,
        openInNewTab,
        visibility,
        icon,
        showIcon,
      });
      applyDocument(document.items, document.focusId);
      toastSuccess("Menu item updated");
    }, { mapFieldErrors: true });
  }

  function handleSaveSeo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    runMenuAction(async () => {
      const document = await updateNavItem(college.id, selectedId, pageSeoPayload(seo));
      applyDocument(document.items, document.focusId);
      toastSuccess("SEO saved");
    }, { mapFieldErrors: true });
  }

  function savePageContent() {
    if (!selectedId || selectedItem?.itemType !== "page") return;
    if (isSelectedProtected) return;
    if (rejectReservedPath(selectedItem.itemType, selectedItem.slug, isSelectedHome)) return;
    runMenuAction(async () => {
      const document = await updateNavItem(college.id, selectedId, {
        content: normalizePageContent(contentHtml),
      });
      applyDocument(document.items, document.focusId);
      const saved = findNavItem(document.items, selectedId);
      setContentHtml(saved?.content ?? "");
      setContentDirty(false);
      toastSuccess("Page content saved");
    });
  }

  function handleSeed() {
    runMenuAction(async () => {
      const document = await seedNavigation(college.id);
      applyDocument(document.items, document.items[0]?.id);
      setExpandedIds(new Set(dropdownIds(document.items)));
      toastSuccess("Starter menu created");
    });
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div>
        <p className="text-[12px] text-slate-400">{college.name} / Navigation</p>
        <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">
          Navigation Structure
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Manage menu hierarchy, page links, and navigation visibility.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(220px,252px)_minmax(240px,272px)_minmax(0,1fr)]">
        <section className="min-w-0 self-start rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-slate-900">Navigation Structure</h3>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => addMenuItem(null)}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-sidebar px-2.5 text-[11px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              Add Menu Item
            </button>
          </div>

          {items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center">
              <p className="text-[12px] text-slate-500">No menu items yet.</p>
              <button
                type="button"
                disabled={saving}
                onClick={handleSeed}
                className="mt-3 h-8 rounded-lg bg-sidebar px-3 text-[11px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
              >
                Use starter menu
              </button>
            </div>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => (
                <NavTreeNode
                  key={item.id}
                  item={item}
                  depth={0}
                  selectedId={selectedId}
                  expandedIds={expandedIds}
                  saving={saving}
                  dropHint={dropHint}
                  onSelect={selectItem}
                  onToggleExpand={toggleExpanded}
                  onAddChild={addMenuItem}
                  onDragStart={(id) => {
                    const level = findLevel(items, id);
                    if (
                      level?.parentId === null &&
                      level.siblings.some((item) => item.id === id && isHomeNavPath(item.slug))
                    ) {
                      return;
                    }
                    dragId.current = id;
                  }}
                  onDragEnd={() => {
                    dragId.current = null;
                    dropHintRef.current = null;
                    setDropHint(null);
                  }}
                  onDragHover={hoverDrop}
                  onDrop={dropOn}
                  reorderLocked={isHomeNavPath(item.slug)}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 max-w-full self-start rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mb-2 flex items-center justify-between gap-1">
            <h3 className="text-[13px] font-semibold text-slate-900">Edit Menu Item</h3>
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                disabled={saving || !selectedId || isSelectedProtected || isSelectedHome}
                onClick={removeItem}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40"
                aria-label="Delete"
                title={
                  isSelectedHome
                    ? "Home stays first in the menu"
                    : isSelectedProtected
                      ? PROTECTED_SYSTEM_NAV_MESSAGE
                      : "Delete"
                }
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                disabled={saving || !selectedItem || isSelectedProtected || isSelectedHome}
                onClick={duplicateItem}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Duplicate"
              >
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border-b border-slate-100">
            <div className="flex min-w-max gap-2.5">
              {EDIT_TABS.filter(
                (tab) =>
                  tab !== "SEO" ||
                  (!isSelectedProtected && (!selectedItem || selectedItem.itemType === "page")),
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveEditTab(tab)}
                  className={cn(
                    "border-b-2 pb-1.5 text-[11px] font-medium transition-colors whitespace-nowrap",
                    activeEditTab === tab
                      ? "border-amber-500 text-slate-900"
                      : "border-transparent text-slate-500 hover:text-slate-700",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeEditTab === "General" && selectedItem ? (
            <form className="mt-2.5 space-y-2" onSubmit={handleUpdate}>
              <label className="block">
                <span className="text-[11px] font-medium text-slate-700">Menu Label</span>
                <input
                  value={menuLabel}
                  readOnly={isSelectedHome}
                  onChange={(event) => setMenuLabel(event.target.value)}
                  className="mt-1 h-8 w-full rounded-md border border-slate-200 px-2 text-[12px] outline-none focus:border-slate-300 read-only:bg-slate-50 read-only:text-slate-600"
                />
                {isSelectedHome ? (
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    The first menu item is always Home.
                  </p>
                ) : null}
              </label>

              <label className="block">
                <span className="text-[11px] font-medium text-slate-700">URL / Slug</span>
                <div className="relative mt-1">
                  <input
                    value={slug}
                    readOnly={isSelectedProtected || isSelectedHome}
                    onChange={(event) => {
                      setSlug(event.target.value);
                      setFieldErrors((current) => ({ ...current, slug: undefined }));
                    }}
                    className="h-8 w-full rounded-md border border-slate-200 py-0 pr-8 pl-2 text-[12px] outline-none focus:border-slate-300 read-only:bg-slate-50 read-only:text-slate-600"
                  />
                  <Link2 className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                </div>
                {isSelectedHome ? (
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Home always uses the path /.
                  </p>
                ) : isSelectedProtected ? (
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Built-in Gallery at /gallery — shows all images from Media uploads. Rename the
                    menu label or reorder only; it cannot use the page editor.
                  </p>
                ) : fieldErrors.slug ? (
                  <p className="mt-0.5 text-[10px] text-red-600">{fieldErrors.slug}</p>
                ) : slugReservedMessage ? (
                  <p className="mt-0.5 text-[10px] text-red-600">{slugReservedMessage}</p>
                ) : (
                  <p className="mt-0.5 truncate text-[10px] text-slate-400">{previewUrl}</p>
                )}
              </label>

              <fieldset>
                <span className="text-[11px] font-medium text-slate-700">Menu Type</span>
                <div className="mt-1 flex flex-col gap-1 text-[11px] text-slate-700">
                  {(["page", "dropdown", "external"] as const).map((type) => (
                    <label key={type} className="inline-flex items-center gap-1.5 capitalize">
                      <input
                        type="radio"
                        name="menuType"
                        checked={menuType === type}
                        disabled={isSelectedHome || (isSelectedProtected && type !== "page")}
                        onChange={() => setMenuType(type)}
                      />
                      {type === "external" ? "External Link" : type}
                    </label>
                  ))}
                </div>
              </fieldset>

              {selectedItem.itemType === "dropdown" ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => addMenuItem(selectedItem)}
                  className="flex h-8 w-full items-center justify-center gap-1 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  Add page under {selectedItem.label}
                </button>
              ) : menuType === "dropdown" ? (
                <p className="text-[11px] text-slate-500">
                  Update this item as a dropdown, then add pages under it.
                </p>
              ) : null}

              <label className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-700">New tab</span>
                <Toggle checked={openInNewTab} onChange={setOpenInNewTab} />
              </label>

              <NavIconPicker
                icon={icon}
                showIcon={showIcon}
                onIconChange={setIcon}
                onShowIconChange={setShowIcon}
              />

              <fieldset>
                <span className="text-[11px] font-medium text-slate-700">Visibility</span>
                <div className="mt-1 space-y-1 text-[11px] text-slate-700">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === "show"}
                      onChange={() => setVisibility("show")}
                    />
                    Show in nav
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === "hide"}
                      onChange={() => setVisibility("hide")}
                    />
                    Hide from nav
                  </label>
                </div>
              </fieldset>

              <label className="block">
                <span className="text-[11px] font-medium text-slate-700">Order</span>
                <input
                  type="number"
                  min={1}
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(Number(event.target.value))}
                  disabled={isSelectedProtected || isSelectedHome}
                  className="mt-1 h-8 w-16 rounded-md border border-slate-200 px-2 text-[12px] outline-none focus:border-slate-300 disabled:bg-slate-50 disabled:text-slate-500"
                />
                {isSelectedHome ? (
                  <p className="mt-0.5 text-[10px] text-slate-500">Home is always order 1.</p>
                ) : null}
              </label>

              {isSelectedProtected ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-[11.5px] leading-relaxed text-slate-600">
                  <p className="font-medium text-slate-800">Built-in gallery page</p>
                  <p className="mt-1">
                    /gallery shows every campus gallery tab and image from Media uploads. Drag this
                    item in the menu tree to reorder it — there is no page body editor.
                  </p>
                  <Link
                    href="/admin/media"
                    className="mt-3 inline-flex h-8 items-center rounded-md bg-sidebar px-3 text-[11px] font-medium text-white hover:bg-slate-800"
                  >
                    Open Media uploads
                  </Link>
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5 pt-1">
                <button
                  type="submit"
                  disabled={saving || Boolean(slugReservedMessage || fieldErrors.slug)}
                  className="h-8 rounded-md bg-sidebar text-[12px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Update"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedItem) return;
                    setMenuLabel(selectedItem.label);
                    setSlug(selectedItem.slug ?? "");
                    setMenuType(selectedItem.itemType);
                    setDisplayOrder(selectedItem.displayOrder);
                    setOpenInNewTab(selectedItem.openInNewTab);
                    setIcon(selectedItem.icon ?? null);
                    setShowIcon(selectedItem.showIcon ?? false);
                    setVisibility(selectedItem.visibility);
                  }}
                  className="h-8 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : activeEditTab === "General" ? (
            <p className="mt-2.5 text-[11.5px] text-slate-500">Select a menu item to edit it.</p>
          ) : (
            selectedItem ? (
              <form className="mt-2.5 space-y-3" onSubmit={handleSaveSeo}>
                <PageSeoFields
                  compact
                  value={seo}
                  onChange={(next) => {
                    setSeo(next);
                    setFieldErrors((current) => ({ ...current, seoTitle: undefined, seoDescription: undefined }));
                  }}
                  fallbackTitle={isSelectedHome ? college.name : `${selectedItem.label} | ${college.name}`}
                  fallbackDescription="The start of this page's content."
                  path={selectedItem.slug ?? "/"}
                  errors={{ seoTitle: fieldErrors.seoTitle, seoDescription: fieldErrors.seoDescription }}
                />
                <p className="text-[10.5px] leading-relaxed text-slate-500">
                  Link previews, the canonical address and structured data are still added automatically.
                </p>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-8 w-full rounded-md bg-sidebar text-[12px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save SEO"}
                </button>
              </form>
            ) : (
              <p className="mt-2.5 text-[11.5px] text-slate-500">Select a page to edit its SEO.</p>
            )
          )}
        </section>

        {!isSelectedProtected ? (
        <aside className="min-w-0 w-full space-y-4 self-start">
          <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-slate-900">Page content</h3>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {selectedItem
                    ? selectedItem.itemType === "page"
                      ? selectedItem.label
                      : `${selectedItem.label} is a ${selectedItem.itemType === "dropdown" ? "dropdown" : "link"}, so it has no page body.`
                    : "Select a page to write its content."}
                </p>
              </div>
              {selectedItem?.itemType === "page" && (
                <button
                  type="button"
                  disabled={saving || !contentDirty}
                  onClick={savePageContent}
                  className="h-8 shrink-0 rounded-lg bg-sidebar px-3 text-[11px] font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save content"}
                </button>
              )}
            </div>
            {selectedItem?.itemType === "page" ? (
              <PageContentEditor
                key={selectedItem.id}
                tenantId={college.id}
                initialHtml={selectedItem.content ?? ""}
                onChange={(html) => {
                  setContentHtml(html);
                  setContentDirty(
                    normalizePageContent(html) !== normalizePageContent(selectedItem.content ?? ""),
                  );
                }}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 px-4 py-10 text-center text-[12px] text-slate-500">
                {selectedItem
                  ? "Choose a page in the menu to edit its content."
                  : "Add or select a page to start writing."}
              </div>
            )}
          </section>
        </aside>
        ) : null}
      </div>

      <FooterLinksEditor initial={initialFooterLinks} />
    </div>
  );
}

function NavTreeNode({
  item,
  depth,
  selectedId,
  expandedIds,
  saving,
  dropHint,
  onSelect,
  onToggleExpand,
  onAddChild,
  onDragStart,
  onDragEnd,
  onDragHover,
  onDrop,
  reorderLocked,
}: {
  item: CollegeNavItemRecord;
  depth: number;
  selectedId: string | null;
  expandedIds: Set<string>;
  saving: boolean;
  dropHint: DropHint | null;
  onSelect: (item: CollegeNavItemRecord) => void;
  onToggleExpand: (id: string) => void;
  onAddChild: (parent: CollegeNavItemRecord) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDragHover: (id: string, placement: "before" | "after") => boolean;
  onDrop: (id: string) => void;
  reorderLocked: boolean;
}) {
  const hasChildren = item.children.length > 0;
  const expanded = expandedIds.has(item.id);
  const selected = selectedId === item.id;
  const hinted = dropHint?.id === item.id ? dropHint.placement : null;
  const canDrag = !saving && !reorderLocked;

  return (
    <>
      <li>
        <div
          className={cn(
            "flex items-center gap-1 rounded-lg px-1.5 py-1.5",
            selected && "bg-blue-50",
            hinted === "before" && "border-t-2 border-blue-500",
            hinted === "after" && "border-b-2 border-blue-500",
          )}
          style={{ paddingLeft: `${depth * 12 + 6}px` }}
          onDragOver={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const placement = event.clientY < rect.top + rect.height / 2 ? "before" : "after";
            if (onDragHover(item.id, placement)) event.preventDefault();
          }}
          onDrop={(event) => {
            event.preventDefault();
            onDrop(item.id);
          }}
        >
          <span
            draggable={canDrag}
            role="button"
            tabIndex={canDrag ? 0 : -1}
            aria-label={reorderLocked ? `${item.label} (fixed first)` : `Drag ${item.label}`}
            aria-disabled={reorderLocked}
            className={cn(
              "flex h-5 w-4 shrink-0 items-center justify-center",
              canDrag
                ? "cursor-grab text-slate-300 active:cursor-grabbing"
                : "cursor-not-allowed text-slate-200",
            )}
            onDragStart={(event) => {
              if (!canDrag) {
                event.preventDefault();
                return;
              }
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", item.id);
              const row = event.currentTarget.closest("li");
              if (row) event.dataTransfer.setDragImage(row, 16, 16);
              onDragStart(item.id);
            }}
            onDragEnd={onDragEnd}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
          {item.itemType === "page" && item.slug === "/" ? (
            <Home className="h-3.5 w-3.5 shrink-0 text-slate-500" strokeWidth={1.75} />
          ) : (
            <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
          )}
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="min-w-0 flex-1 truncate text-left text-[12px] font-medium text-slate-800"
          >
            {item.label}
          </button>
          <NavTypeBadge type={item.itemType} />
          {item.itemType === "dropdown" && (
            <button
              type="button"
              onClick={() => onAddChild(item)}
              className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:bg-slate-100"
              aria-label={`Add page under ${item.label}`}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          )}
          {hasChildren && (
            <button
              type="button"
              onClick={() => onToggleExpand(item.id)}
              className="text-[10px] text-slate-400 hover:text-slate-600"
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              {expanded ? "−" : "+"}
            </button>
          )}
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100"
            aria-label={`More actions for ${item.label}`}
          >
            <MoreVertical className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </li>
      {hasChildren && expanded && (
        <ul>
          {item.children.map((child) => (
            <NavTreeNode
              key={child.id}
              item={child}
              depth={depth + 1}
              selectedId={selectedId}
              expandedIds={expandedIds}
              saving={saving}
              dropHint={dropHint}
              onSelect={onSelect}
              onToggleExpand={onToggleExpand}
              onAddChild={onAddChild}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDragHover={onDragHover}
              onDrop={onDrop}
              reorderLocked={false}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function NavTypeBadge({ type }: { type: CollegeNavItemRecord["itemType"] }) {
  const label = type === "page" ? "Page" : type === "dropdown" ? "Dropdown" : "Link";
  const Icon = type === "page" ? FileText : type === "dropdown" ? ChevronDown : Link2;
  return (
    <span
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
        type === "page"
          ? "bg-emerald-50 text-emerald-700"
          : type === "external"
            ? "bg-amber-50 text-amber-700"
            : "bg-blue-50 text-blue-700",
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
    </span>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-5 w-9 rounded-full transition-colors",
        checked ? "bg-blue-600" : "bg-slate-300",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}
