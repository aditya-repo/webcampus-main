import { Download, File as FileIcon, FileText } from "lucide-react";

import { formatFileSize, type AttachmentKind } from "@/shared/message-attachments";

/** Files sent with a message: photos as thumbnails, videos playable, documents as download cards. */

export type MessageAttachmentItem = { id: string; fileName: string; contentType: string; size: number; kind: AttachmentKind };

export function MessageAttachmentsList({ api, attachments }: { api: string; attachments: MessageAttachmentItem[] }) {
  if (attachments.length === 0) return null;
  const url = (id: string) => `${api}/attachments/${encodeURIComponent(id)}`;
  const images = attachments.filter((file) => file.kind === "image");
  const videos = attachments.filter((file) => file.kind === "video");
  const files = attachments.filter((file) => file.kind === "file");

  return (
    <div className="mt-3 space-y-2 sm:pl-12">
      <p className="text-[11.5px] font-medium text-slate-500">
        {attachments.length} attachment{attachments.length === 1 ? "" : "s"}
      </p>
      {images.length ? (
        <ul className="flex flex-wrap gap-2">
          {images.map((file) => (
            <li key={file.id}>
              <a
                href={url(file.id)}
                target="_blank"
                rel="noopener"
                title={`${file.fileName} · ${formatFileSize(file.size)}`}
                className="block overflow-hidden rounded-lg border border-slate-200 bg-slate-50 hover:border-slate-300"
              >
                {/* Private files come from the app itself; next/image would need them public. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url(file.id)} alt={file.fileName} loading="lazy" className="h-28 w-40 object-cover" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {videos.map((file) => (
        <figure key={file.id} className="max-w-md overflow-hidden rounded-lg border border-slate-200 bg-black">
          <video src={url(file.id)} controls preload="metadata" className="max-h-72 w-full" />
          <figcaption className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 text-[12px] text-slate-600">
            <span className="truncate">{file.fileName}</span>
            <a href={`${url(file.id)}?download=1`} className="shrink-0 font-medium text-sky-700 hover:underline">
              Download
            </a>
          </figcaption>
        </figure>
      ))}
      {files.length ? (
        <ul className="flex flex-wrap gap-2">
          {files.map((file) => {
            const Icon = file.contentType === "application/pdf" ? FileText : FileIcon;
            const opensInBrowser = file.contentType === "application/pdf";
            return (
              <li key={file.id}>
                <a
                  href={opensInBrowser ? url(file.id) : `${url(file.id)}?download=1`}
                  target={opensInBrowser ? "_blank" : undefined}
                  rel="noopener"
                  className="flex w-60 items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 hover:border-slate-300 hover:bg-slate-50"
                >
                  <Icon className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium text-slate-800">{file.fileName}</span>
                    <span className="block text-[11.5px] text-slate-500">{formatFileSize(file.size)}</span>
                  </span>
                  <Download className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
