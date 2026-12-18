"use client";

import { useRef, useState } from "react";
import { ImageIcon, Trash2, Upload } from "lucide-react";

import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import {
  deleteCollegeMedia,
  replaceCollegeMedia,
  uploadCollegeMedia,
} from "@/lib/api/college-media";
import {
  patchSiteMedia,
  type SiteMediaAssignment,
  type SiteMediaRecord,
} from "@/lib/api/site-media";
import { cn } from "@/lib/cn";
import { collegeAdminMediaPreviewUrl } from "@/lib/media/tenant-media-space";
import { toastSuccess } from "@/lib/toast";
import {
  ImagesLoadingProvider,
  useForceImagesLoading,
} from "@/components/ui/images-loading-bar";

import { AdminSectionCard } from "./admin-section-card";
import { GalleryManagementSection } from "./gallery-management-section";

type MediaSlotKey = "logo" | "favicon" | "principal" | "collegeImage";

type MediaUploadsViewProps = {
  tenantId: string;
  initial: SiteMediaRecord;
};

const SLOT_META: Record<
  MediaSlotKey,
  { title: string; description: string; hint: string }
> = {
  logo: {
    title: "College logo",
    description: "Shown in the site header. Stored in DigitalOcean Spaces.",
    hint: "Square or wide PNG/SVG/WebP, up to 8 MB.",
  },
  favicon: {
    title: "Favicon",
    description: "The small icon in the browser tab and bookmarks for your website.",
    hint: "Square ICO, PNG or SVG, ideally 512×512 px (at least 48×48).",
  },
  principal: {
    title: "Principal photo",
    description: "Official portrait for leadership sections and future profile blocks.",
    hint: "Portrait JPG or PNG, up to 8 MB.",
  },
  collegeImage: {
    title: "College image",
    description: "Main campus photo on the homepage About section.",
    hint: "Landscape JPG or WebP, up to 8 MB.",
  },
};

const SLOT_PATCH_KEY = {
  logo: "logoMediaId",
  favicon: "faviconMediaId",
  principal: "principalMediaId",
  collegeImage: "collegeImageMediaId",
} as const satisfies Record<MediaSlotKey, string>;

const EMPTY_ASSIGNMENT: SiteMediaAssignment = {
  mediaId: null,
  fileName: null,
  url: null,
  readUrl: null,
  byteSize: null,
  updatedAt: null,
};

const IMAGE_ACCEPT = "image/jpeg,image/png,image/gif,image/webp,image/svg+xml";
const FAVICON_ACCEPT = ".ico,image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml,image/webp";

function previewSrc(assignment: SiteMediaAssignment) {
  return collegeAdminMediaPreviewUrl(assignment);
}

function formatBytes(bytes: number | null) {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type SingleSlotSectionProps = {
  tenantId: string;
  slot: MediaSlotKey;
  assignment: SiteMediaAssignment;
  busy: boolean;
  onBusy: (value: boolean) => void;
  onUpdated: (next: SiteMediaRecord) => void;
};

function SingleSlotSection({
  tenantId,
  slot,
  assignment,
  busy,
  onBusy,
  onUpdated,
}: SingleSlotSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const meta = SLOT_META[slot];
  const src = previewSrc(assignment);

  const patchKey = SLOT_PATCH_KEY[slot];
  const accept = slot === "favicon" ? FAVICON_ACCEPT : IMAGE_ACCEPT;

  async function applyMediaId(mediaId: string | null) {
    onBusy(true);
    try {
      const next = await patchSiteMedia({ [patchKey]: mediaId });
      onUpdated(next);
      toastSuccess(mediaId ? "Image saved" : "Image removed");
    } catch (error) {
      handleGlobalApiError(error, "Could not update this image slot");
    } finally {
      onBusy(false);
    }
  }

  async function onFileSelected(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    onBusy(true);
    try {
      let mediaId = assignment.mediaId;
      if (mediaId) {
        const replaced = await replaceCollegeMedia(tenantId, mediaId, file);
        mediaId = replaced.id;
      } else {
        const created = await uploadCollegeMedia(tenantId, "image", file);
        mediaId = created.id;
      }
      const next = await patchSiteMedia({ [patchKey]: mediaId });
      onUpdated(next);
      toastSuccess("Uploaded to DigitalOcean Spaces");
    } catch (error) {
      handleGlobalApiError(error, "Upload failed");
    } finally {
      onBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onRemove() {
    if (!assignment.mediaId) return;
    onBusy(true);
    try {
      await applyMediaId(null);
    } finally {
      onBusy(false);
    }
  }

  return (
    <AdminSectionCard title={meta.title} description={meta.description} className="h-full">
      <div className="flex h-full flex-col gap-4">
        <div
          className={cn(
            "relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-200 bg-slate-50",
            src ? "border-solid border-slate-200 bg-white" : "",
          )}
        >
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-full w-full object-contain p-2" />
          ) : (
            <div className="flex flex-col items-center gap-1 text-slate-400">
              <ImageIcon className="h-8 w-8" strokeWidth={1.25} />
              <span className="text-[11px]">No image yet</span>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {assignment.fileName ? (
            <div className="flex min-w-0 items-baseline justify-between gap-3">
              <p
                className="min-w-0 truncate text-[12.5px] font-medium text-slate-800"
                title={assignment.fileName}
              >
                {assignment.fileName}
              </p>
              {formatBytes(assignment.byteSize) ? (
                <p className="shrink-0 text-[11px] text-slate-400">
                  {formatBytes(assignment.byteSize)}
                </p>
              ) : null}
            </div>
          ) : null}
          <p className="text-[12px] text-slate-500">{meta.hint}</p>

          <div className="mt-auto flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {assignment.mediaId ? "Replace image" : "Upload image"}
            </button>
            {assignment.mediaId ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onRemove()}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => void onFileSelected(event.target.files)}
      />
    </AdminSectionCard>
  );
}

export function MediaUploadsView({ tenantId, initial }: MediaUploadsViewProps) {
  return (
    <ImagesLoadingProvider>
      <MediaUploadsViewInner tenantId={tenantId} initial={initial} />
    </ImagesLoadingProvider>
  );
}

function MediaUploadsViewInner({ tenantId, initial }: MediaUploadsViewProps) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const carouselInputRef = useRef<HTMLInputElement>(null);
  useForceImagesLoading(busy);

  async function onCarouselUpload(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    if (data.carousel.length >= 5) return;
    setBusy(true);
    try {
      const created = await uploadCollegeMedia(tenantId, "image", file);
      const ids = [...data.carousel.map((item) => item.mediaId).filter(Boolean), created.id] as string[];
      const next = await patchSiteMedia({ carouselMediaIds: ids.slice(0, 5) });
      setData(next);
      toastSuccess("Carousel slide uploaded to Spaces");
    } catch (error) {
      handleGlobalApiError(error, "Could not add carousel image");
    } finally {
      setBusy(false);
      if (carouselInputRef.current) carouselInputRef.current.value = "";
    }
  }

  async function removeCarouselSlide(index: number) {
    const ids = data.carousel
      .map((item) => item.mediaId)
      .filter((id): id is string => Boolean(id));
    ids.splice(index, 1);
    setBusy(true);
    try {
      const next = await patchSiteMedia({ carouselMediaIds: ids });
      setData(next);
      toastSuccess("Slide removed from carousel");
    } catch (error) {
      handleGlobalApiError(error, "Could not update carousel");
    } finally {
      setBusy(false);
    }
  }

  async function deleteCarouselAsset(index: number) {
    const item = data.carousel[index];
    if (!item?.mediaId) return;
    setBusy(true);
    try {
      await deleteCollegeMedia(tenantId, item.mediaId);
      await removeCarouselSlide(index);
    } catch (error) {
      handleGlobalApiError(error, "Could not delete file");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">Media uploads</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          Manage key website images for this college. Every upload is stored in your DigitalOcean
          Spaces bucket and linked to the public site.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SingleSlotSection
          tenantId={tenantId}
          slot="logo"
          assignment={data.logo}
          busy={busy}
          onBusy={setBusy}
          onUpdated={setData}
        />
        <SingleSlotSection
          tenantId={tenantId}
          slot="favicon"
          assignment={data.favicon ?? EMPTY_ASSIGNMENT}
          busy={busy}
          onBusy={setBusy}
          onUpdated={setData}
        />
        <SingleSlotSection
          tenantId={tenantId}
          slot="principal"
          assignment={data.principal}
          busy={busy}
          onBusy={setBusy}
          onUpdated={setData}
        />
        <SingleSlotSection
          tenantId={tenantId}
          slot="collegeImage"
          assignment={data.collegeImage}
          busy={busy}
          onBusy={setBusy}
          onUpdated={setData}
        />
      </div>

      <AdminSectionCard
        title="Carousel images"
        description="Homepage hero backgrounds you assign here (up to 5). They replace the default slide photos in order; the homepage still shows two sample slides until you add images."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.carousel
              .filter((slide) => slide.mediaId)
              .map((slide, index) => {
              const src = previewSrc(slide);
              return (
                <div
                  key={slide.mediaId ?? `empty-${index}`}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[16/10] bg-slate-100">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
                    <span className="truncate text-[11px] text-slate-600">
                      Slide {index + 1}
                      {slide.fileName ? ` · ${slide.fileName}` : ""}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void deleteCarouselAsset(index)}
                      className="shrink-0 text-[11px] font-medium text-red-600 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {data.carousel.filter((slide) => slide.mediaId).length === 0 ? (
            <p className="text-[12.5px] text-slate-500">
              No carousel images yet. Use &ldquo;Add carousel image&rdquo; below—gallery uploads are
              separate and do not appear here automatically.
            </p>
          ) : null}

          <button
            type="button"
            disabled={busy || data.carousel.length >= 5}
            onClick={() => carouselInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            Add carousel image
          </button>
          <input
            ref={carouselInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(event) => void onCarouselUpload(event.target.files)}
          />
        </div>
      </AdminSectionCard>

      <GalleryManagementSection
        tenantId={tenantId}
        gallery={data.gallery}
        busy={busy}
        onBusy={setBusy}
        onUpdated={setData}
      />

      <p className="text-[11px] text-slate-400">
        Logo, favicon, carousel, and gallery files are managed here. All uploads use DigitalOcean Spaces.
      </p>
    </div>
  );
}
