"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import {
  deleteCollegeMedia,
  listCollegeMedia,
  replaceCollegeMedia,
  uploadCollegeMedia,
  type CollegeMediaRecord,
} from "@/lib/api/college-media";
import { ApiError } from "@/lib/api/http";
import type { TenantMediaKind } from "@/lib/media/tenant-media-space";

type TenantMediaLibraryDialogProps = {
  tenantId: string;
  kind: TenantMediaKind;
  onClose: () => void;
  onSelect: (file: CollegeMediaRecord) => void;
  closeOnSelect?: boolean;
  title?: string;
};

export function TenantMediaLibraryDialog({
  tenantId,
  kind,
  onClose,
  onSelect,
  closeOnSelect = true,
  title,
}: TenantMediaLibraryDialogProps) {
  const titleId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);
  const { confirm } = useAppDialog();
  const [files, setFiles] = useState<CollegeMediaRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listCollegeMedia(tenantId, kind)
      .then((result) => {
        if (active) setFiles(result.data);
      })
      .catch((cause) => {
        if (active) setError(messageFrom(cause));
      });
    return () => {
      active = false;
    };
  }, [tenantId, kind]);

  async function refresh() {
    const result = await listCollegeMedia(tenantId, kind);
    setFiles(result.data);
  }

  function pick(file: CollegeMediaRecord) {
    onSelect(file);
    if (closeOnSelect) onClose();
  }

  async function onPick(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    const replacing = replaceId.current;
    replaceId.current = null;
    setBusy(true);
    setError(null);
    try {
      if (replacing) {
        await replaceCollegeMedia(tenantId, replacing, file);
        await refresh();
      } else {
        const created = await uploadCollegeMedia(tenantId, kind, file);
        pick(created);
      }
    } catch (cause) {
      setError(messageFrom(cause));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onDelete(file: CollegeMediaRecord) {
    const accepted = await confirm({
      title: "Delete file",
      message: `Delete ${file.fileName}? This removes it from storage.`,
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!accepted) return;
    setBusy(true);
    setError(null);
    try {
      await deleteCollegeMedia(tenantId, file.id);
      await refresh();
    } catch (cause) {
      setError(messageFrom(cause));
    } finally {
      setBusy(false);
    }
  }

  const accept =
    kind === "image"
      ? "image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
      : ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";

  const dialogTitle =
    title ?? (kind === "image" ? "Tenant media — images" : "Tenant media — documents");

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[131] w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id={titleId} className="text-[16px] font-semibold text-slate-900">
              {dialogTitle}
            </h2>
            <p className="mt-1 text-[12.5px] leading-5 text-slate-500">
              Files are stored in your DigitalOcean Spaces bucket for this college.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="space-y-4 px-5 py-4">
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
              {error}
            </p>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(event) => void onPick(event.target.files)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              replaceId.current = null;
              fileRef.current?.click();
            }}
            className="h-9 rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {busy ? "Working…" : kind === "image" ? "Upload image" : "Upload document"}
          </button>
          <ul className="max-h-64 space-y-2 overflow-y-auto">
            {files.length === 0 ? (
              <li className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-[12px] text-slate-500">
                No {kind === "image" ? "images" : "documents"} yet.
              </li>
            ) : (
              files.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-slate-800">{file.fileName}</p>
                    <p className="text-[11px] text-slate-500">{formatBytes(file.byteSize)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => pick(file)}
                      className="h-7 rounded-md px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Select
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        replaceId.current = file.id;
                        fileRef.current?.click();
                      }}
                      className="h-7 rounded-md px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Replace
                    </button>
                    <a
                      href={file.readUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-7 items-center rounded-md px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Open
                    </a>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onDelete(file)}
                      className="h-7 rounded-md px-2 text-[11px] font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** @deprecated Use TenantMediaLibraryDialog — kept for the page content editor. */
export function MediaLibraryDialog({
  tenantId,
  kind,
  onClose,
  onInsert,
}: {
  tenantId: string;
  kind: TenantMediaKind;
  onClose: () => void;
  onInsert: (file: CollegeMediaRecord, alt: string) => void;
}) {
  return (
    <TenantMediaLibraryDialog
      tenantId={tenantId}
      kind={kind}
      onClose={onClose}
      onSelect={(file) => onInsert(file, "")}
      title={kind === "image" ? "Insert image" : "Insert document"}
    />
  );
}

function messageFrom(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Could not update the file.";
}

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
