"use client";

import { useMemo, useRef, useState } from "react";
import { ImageIcon, Plus, Star, Trash2, Upload } from "lucide-react";

import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { deleteCollegeMedia, uploadCollegeMedia } from "@/lib/api/college-media";
import { patchSiteMedia, type SiteMediaRecord } from "@/lib/api/site-media";
import { cn } from "@/lib/cn";
import { collegeAdminMediaPreviewUrl } from "@/lib/media/tenant-media-space";
import { toastSuccess } from "@/lib/toast";

import { AdminSectionCard } from "./admin-section-card";

type GalleryManagementSectionProps = {
  tenantId: string;
  gallery: SiteMediaRecord["gallery"];
  busy: boolean;
  onBusy: (value: boolean) => void;
  onUpdated: (next: SiteMediaRecord) => void;
};

type StoredTab = {
  id: string;
  label: string;
  items: Array<{
    id: string;
    mediaId: string;
    caption: string | null;
    featured: boolean;
  }>;
};

function newTabId() {
  return `gallery-tab-${Date.now().toString(36)}`;
}

function newItemId() {
  return `gallery-item-${Date.now().toString(36)}`;
}

function tabsToStored(tabs: SiteMediaRecord["gallery"]["tabs"]): StoredTab[] {
  return tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    items: tab.items.map((item) => ({
      id: item.id,
      mediaId: item.mediaId,
      caption: item.caption,
      featured: item.featured ?? false,
    })),
  }));
}

function previewSrc(item: SiteMediaRecord["gallery"]["tabs"][number]["items"][number]) {
  return collegeAdminMediaPreviewUrl(item);
}

export function GalleryManagementSection({
  tenantId,
  gallery,
  busy,
  onBusy,
  onUpdated,
}: GalleryManagementSectionProps) {
  const [activeTabId, setActiveTabId] = useState(gallery.tabs[0]?.id ?? "");
  const uploadRef = useRef<HTMLInputElement>(null);

  const storedTabs = useMemo(() => tabsToStored(gallery.tabs), [gallery.tabs]);
  const activeTab = storedTabs.find((tab) => tab.id === activeTabId) ?? storedTabs[0];
  const activeResolved = gallery.tabs.find((tab) => tab.id === activeTab?.id);

  async function persistTabs(nextTabs: StoredTab[]) {
    onBusy(true);
    try {
      const next = await patchSiteMedia({ galleryTabs: nextTabs });
      onUpdated(next);
      if (!nextTabs.some((tab) => tab.id === activeTabId)) {
        setActiveTabId(nextTabs[0]?.id ?? "");
      }
      toastSuccess("Gallery saved");
    } catch (error) {
      handleGlobalApiError(error, "Could not save gallery");
    } finally {
      onBusy(false);
    }
  }

  function addTab() {
    const tab: StoredTab = { id: newTabId(), label: `Gallery ${storedTabs.length + 1}`, items: [] };
    void persistTabs([...storedTabs, tab]);
    setActiveTabId(tab.id);
  }

  function removeTab(tabId: string) {
    if (storedTabs.length <= 1) return;
    void persistTabs(storedTabs.filter((tab) => tab.id !== tabId));
  }

  function renameTab(tabId: string, label: string) {
    void persistTabs(
      storedTabs.map((tab) => (tab.id === tabId ? { ...tab, label: label.trim() || tab.label } : tab)),
    );
  }

  function updateCaption(itemId: string, caption: string) {
    if (!activeTab) return;
    const nextTabs = storedTabs.map((tab) =>
      tab.id !== activeTab.id
        ? tab
        : {
            ...tab,
            items: tab.items.map((item) =>
              item.id === itemId ? { ...item, caption: caption.trim() || null } : item,
            ),
          },
    );
    void persistTabs(nextTabs);
  }

  function toggleFeatured(itemId: string) {
    if (!activeTab) return;
    const nextTabs = storedTabs.map((tab) =>
      tab.id !== activeTab.id
        ? tab
        : {
            ...tab,
            items: tab.items.map((item) =>
              item.id === itemId ? { ...item, featured: !item.featured } : item,
            ),
          },
    );
    void persistTabs(nextTabs);
  }

  async function deleteItemAndFile(itemId: string, mediaId: string) {
    if (!activeTab) return;
    onBusy(true);
    try {
      await deleteCollegeMedia(tenantId, mediaId);
      const nextTabs = storedTabs.map((tab) =>
        tab.id !== activeTab.id
          ? tab
          : { ...tab, items: tab.items.filter((item) => item.id !== itemId) },
      );
      const next = await patchSiteMedia({ galleryTabs: nextTabs });
      onUpdated(next);
      toastSuccess("Image removed");
    } catch (error) {
      handleGlobalApiError(error, "Could not delete image");
    } finally {
      onBusy(false);
    }
  }

  async function onUpload(list: FileList | null) {
    if (!list?.length || !activeTab) return;
    const files = Array.from(list);
    onBusy(true);
    try {
      const created = await Promise.all(
        files.map((file) => uploadCollegeMedia(tenantId, "image", file)),
      );
      const newItems = created.map((entry, index) => ({
        id: newItemId() + index.toString(36),
        mediaId: entry.id,
        caption: null as string | null,
        featured: false,
      }));
      const nextTabs = storedTabs.map((tab) =>
        tab.id !== activeTab.id ? tab : { ...tab, items: [...tab.items, ...newItems] },
      );
      const next = await patchSiteMedia({ galleryTabs: nextTabs });
      onUpdated(next);
      toastSuccess(
        files.length === 1
          ? "Gallery image uploaded to Spaces"
          : `${files.length} gallery images uploaded to Spaces`,
      );
    } catch (error) {
      handleGlobalApiError(error, "Upload failed");
    } finally {
      onBusy(false);
      if (uploadRef.current) uploadRef.current.value = "";
    }
  }

  return (
    <AdminSectionCard
      title="Campus gallery"
      description="Organize gallery images in tabs. Upload multiple files at once. Star images as featured — only featured photos appear on the homepage gallery."
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          {storedTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={busy}
              onClick={() => setActiveTabId(tab.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                tab.id === activeTab?.id
                  ? "bg-sidebar text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            disabled={busy || storedTabs.length >= 12}
            onClick={addTab}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-[12px] font-medium text-slate-600 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add tab
          </button>
        </div>

        {activeTab ? (
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Tab name
            </label>
            <input
              type="text"
              defaultValue={activeTab.label}
              key={activeTab.id}
              disabled={busy}
              onBlur={(event) => renameTab(activeTab.id, event.target.value)}
              className="h-8 min-w-[10rem] rounded-lg border border-slate-200 px-2.5 text-[13px] text-slate-800"
            />
            {storedTabs.length > 1 ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => removeTab(activeTab.id)}
                className="text-[12px] font-medium text-red-600 hover:underline disabled:opacity-50"
              >
                Delete tab
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {activeResolved?.items.map((item) => {
            const src = previewSrc(item);
            const storedItem = activeTab?.items.find((entry) => entry.id === item.id);
            const featured = storedItem?.featured ?? item.featured ?? false;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-400">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    title={featured ? "Featured on homepage" : "Mark as featured"}
                    aria-pressed={featured}
                    onClick={() => toggleFeatured(item.id)}
                    className={cn(
                      "absolute right-1.5 top-1.5 rounded-md p-1 shadow-sm transition-colors disabled:opacity-50",
                      featured
                        ? "bg-amber-400 text-white hover:bg-amber-500"
                        : "bg-white/90 text-slate-500 hover:bg-white hover:text-amber-600",
                    )}
                  >
                    <Star className={cn("h-3.5 w-3.5", featured && "fill-current")} />
                  </button>
                </div>
                <div className="space-y-1.5 border-t border-slate-100 p-2">
                  <input
                    type="text"
                    defaultValue={item.caption ?? ""}
                    key={`${item.id}-${item.caption ?? ""}`}
                    disabled={busy}
                    placeholder="Caption"
                    onBlur={(event) => updateCaption(item.id, event.target.value)}
                    className="h-7 w-full rounded-md border border-slate-200 px-2 text-[11px] text-slate-800"
                  />
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[10px] text-slate-500">{item.fileName}</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void deleteItemAndFile(item.id, item.mediaId)}
                      className="inline-flex shrink-0 items-center text-red-600 hover:text-red-700 disabled:opacity-50"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {activeResolved && activeResolved.items.length === 0 ? (
          <p className="text-[12.5px] text-slate-500">No images in this tab yet.</p>
        ) : null}

        <button
          type="button"
          disabled={busy || !activeTab}
          onClick={() => uploadRef.current?.click()}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <Upload className="h-4 w-4" />
          Upload images to this tab
        </button>
        <input
          ref={uploadRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          className="hidden"
          onChange={(event) => void onUpload(event.target.files)}
        />
      </div>
    </AdminSectionCard>
  );
}
