"use client";

import { useState, type ReactNode } from "react";
import { FileText, Link2 } from "lucide-react";

import type { CollegeMediaRecord } from "@/lib/api/college-media";
import {
  collegeMediaToTenantObject,
  formatNoticeLinkTargetLabel,
  resolveTenantMediaHref,
  type NoticeLinkKind,
} from "@/lib/media/tenant-media-space";
import { cn } from "@/lib/cn";

import { TenantMediaLibraryDialog } from "./tenant-media-library-dialog";

export type NoticeLinkTargetValue = {
  linkKind: NoticeLinkKind;
  href: string;
  mediaId: string | null;
  mediaFileName: string | null;
};

type NoticeLinkTargetFieldProps = {
  tenantId: string;
  value: NoticeLinkTargetValue;
  onChange: (value: NoticeLinkTargetValue) => void;
  hrefError?: string;
  mediaError?: string;
};

export function NoticeLinkTargetField({
  tenantId,
  value,
  onChange,
  hrefError,
  mediaError,
}: NoticeLinkTargetFieldProps) {
  const [libraryOpen, setLibraryOpen] = useState(false);

  function setLinkKind(linkKind: NoticeLinkKind) {
    if (linkKind === "url") {
      onChange({
        linkKind: "url",
        href: value.linkKind === "url" ? value.href : "#",
        mediaId: null,
        mediaFileName: null,
      });
      return;
    }
    onChange({
      linkKind: "document",
      href: "",
      mediaId: value.mediaId,
      mediaFileName: value.mediaFileName,
    });
  }

  function onDocumentSelected(file: CollegeMediaRecord) {
    const media = collegeMediaToTenantObject(file);
    onChange({
      linkKind: "document",
      href: resolveTenantMediaHref(media),
      mediaId: media.id,
      mediaFileName: media.fileName,
    });
  }

  return (
    <div className="space-y-3">
      <div>
        <span className="text-[12px] font-medium text-slate-700">Link target</span>
        <div className="mt-2 flex flex-wrap gap-2">
          <KindToggle
            active={value.linkKind === "url"}
            onClick={() => setLinkKind("url")}
            icon={<Link2 className="h-3.5 w-3.5" />}
            label="URL link"
          />
          <KindToggle
            active={value.linkKind === "document"}
            onClick={() => setLinkKind("document")}
            icon={<FileText className="h-3.5 w-3.5" />}
            label="Document"
          />
        </div>
      </div>

      {value.linkKind === "url" ? (
        <label className="block">
          <span className="text-[12px] font-medium text-slate-700">Link URL</span>
          <input
            value={value.href}
            onChange={(event) =>
              onChange({
                ...value,
                linkKind: "url",
                href: event.target.value,
                mediaId: null,
                mediaFileName: null,
              })
            }
            placeholder="https:// or #section"
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-[13px] outline-none focus:border-slate-300"
          />
          {hrefError ? <p className="mt-1 text-[12px] text-red-600">{hrefError}</p> : null}
        </label>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <p className="text-[12px] font-medium text-slate-700">Document in Spaces</p>
          <p className="mt-1 truncate text-[13px] text-slate-800">
            {formatNoticeLinkTargetLabel(value)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="inline-flex h-9 items-center rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800"
            >
              {value.mediaId ? "Change document" : "Choose document"}
            </button>
            {value.mediaId ? (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    linkKind: "document",
                    href: "",
                    mediaId: null,
                    mediaFileName: null,
                  })
                }
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear
              </button>
            ) : null}
          </div>
          {mediaError ? <p className="mt-2 text-[12px] text-red-600">{mediaError}</p> : null}
        </div>
      )}

      {libraryOpen ? (
        <TenantMediaLibraryDialog
          tenantId={tenantId}
          kind="document"
          title="Choose notice document"
          onClose={() => setLibraryOpen(false)}
          onSelect={onDocumentSelected}
        />
      ) : null}
    </div>
  );
}

function KindToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
        active
          ? "border-sidebar bg-sidebar text-white"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
