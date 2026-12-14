/**
 * Which files can be sent with a message. The type is decided by the file
 * extension, never by what the browser claims. Copied to the college app.
 */

/** 24 MB: the server's request limit is 25 MB, and the upload wrapper needs a little room. */
export const ATTACHMENT_MAX_BYTES = 24 * 1024 * 1024;
export const ATTACHMENTS_PER_MESSAGE = 10;

export type AttachmentKind = "image" | "video" | "file";

const TYPES: Record<string, { contentType: string; kind: AttachmentKind }> = {
  jpg: { contentType: "image/jpeg", kind: "image" },
  jpeg: { contentType: "image/jpeg", kind: "image" },
  png: { contentType: "image/png", kind: "image" },
  gif: { contentType: "image/gif", kind: "image" },
  webp: { contentType: "image/webp", kind: "image" },
  heic: { contentType: "image/heic", kind: "file" },
  mp4: { contentType: "video/mp4", kind: "video" },
  m4v: { contentType: "video/mp4", kind: "video" },
  webm: { contentType: "video/webm", kind: "video" },
  mov: { contentType: "video/quicktime", kind: "video" },
  pdf: { contentType: "application/pdf", kind: "file" },
  doc: { contentType: "application/msword", kind: "file" },
  docx: { contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", kind: "file" },
  xls: { contentType: "application/vnd.ms-excel", kind: "file" },
  xlsx: { contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", kind: "file" },
  ppt: { contentType: "application/vnd.ms-powerpoint", kind: "file" },
  pptx: { contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", kind: "file" },
  odt: { contentType: "application/vnd.oasis.opendocument.text", kind: "file" },
  ods: { contentType: "application/vnd.oasis.opendocument.spreadsheet", kind: "file" },
  odp: { contentType: "application/vnd.oasis.opendocument.presentation", kind: "file" },
  rtf: { contentType: "application/rtf", kind: "file" },
  txt: { contentType: "text/plain; charset=utf-8", kind: "file" },
  csv: { contentType: "text/csv; charset=utf-8", kind: "file" },
  zip: { contentType: "application/zip", kind: "file" },
};

/** For the file picker. */
export const ATTACHMENT_ACCEPT = Object.keys(TYPES)
  .map((extension) => `.${extension}`)
  .join(",");

export function attachmentType(fileName: string) {
  const extension = fileName.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  return TYPES[extension] ?? null;
}

export function attachmentKind(contentType: string): AttachmentKind {
  if (/^image\/(jpeg|png|gif|webp)$/.test(contentType)) return "image";
  if (/^video\/(mp4|webm|quicktime)$/.test(contentType)) return "video";
  return "file";
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}
