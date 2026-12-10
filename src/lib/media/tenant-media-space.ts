import type { CollegeMediaRecord } from "@/lib/api/college-media";

export type TenantMediaKind = CollegeMediaRecord["kind"];

export const TENANT_MEDIA_KINDS = ["image", "document"] as const satisfies readonly TenantMediaKind[];

/** Normalized view of a tenant file stored in DigitalOcean Spaces. */
export type TenantMediaObject = {
  id: string;
  tenantId: string;
  kind: TenantMediaKind;
  fileName: string;
  contentType: string;
  byteSize: number;
  objectKey: string;
  /** Public CDN URL when Spaces is configured. */
  url: string;
  /** Authenticated read URL served by the college admin API. */
  readUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type NoticeLinkKind = "url" | "document";

export function collegeMediaToTenantObject(record: CollegeMediaRecord): TenantMediaObject {
  return {
    id: record.id,
    tenantId: record.tenantId,
    kind: record.kind,
    fileName: record.fileName,
    contentType: record.contentType,
    byteSize: record.byteSize,
    objectKey: record.objectKey,
    url: record.url,
    readUrl: record.readUrl,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

/** Prefer CDN URL; otherwise use the college-site media proxy (not raw admin API paths). */
export function collegeAdminMediaPreviewUrl(media: {
  mediaId?: string | null;
  url?: string | null;
  readUrl?: string | null;
}): string | null {
  const publicUrl = media.url?.trim();
  if (publicUrl?.startsWith("http://") || publicUrl?.startsWith("https://")) {
    return publicUrl;
  }
  const mediaId = media.mediaId?.trim();
  if (mediaId) return `/api/college/media/${mediaId}/file`;

  const read = media.readUrl?.trim();
  if (!read) return publicUrl || null;
  if (read.startsWith("/api/college/")) return read;
  const match = read.match(/\/media\/([^/?#]+)\/file\/?$/);
  if (match) return `/api/college/media/${match[1]}/file`;
  return read;
}

/** Prefer the public object URL; fall back to the college-site media proxy. */
export function resolveTenantMediaHref(media: Pick<TenantMediaObject, "url" | "readUrl">) {
  const href = collegeAdminMediaPreviewUrl(media);
  return href || "#";
}

export function formatNoticeLinkTargetLabel(input: {
  linkKind?: NoticeLinkKind;
  href?: string;
  mediaFileName?: string | null;
}) {
  if (input.linkKind === "document") {
    return input.mediaFileName?.trim() || "Document";
  }
  const href = input.href?.trim();
  return href || "—";
}
