import { apiDelete, apiGet, apiPatch, apiSendForm } from "./http";

export type CollegeMediaRecord = {
  id: string;
  tenantId: string;
  kind: "image" | "document";
  fileName: string;
  contentType: string;
  byteSize: number;
  objectKey: string;
  url: string;
  readUrl: string;
  createdAt: string;
  updatedAt: string;
};

type MediaListResponse = { data: CollegeMediaRecord[] };

export function listCollegeMedia(tenantId: string, kind?: "image" | "document") {
  const query = kind ? `?kind=${kind}` : "";
  return apiGet<MediaListResponse>(`/api/college/media${query}`);
}

export function uploadCollegeMedia(tenantId: string, kind: "image" | "document", file: File) {
  const body = new FormData();
  body.set("kind", kind);
  body.set("file", file);
  return apiSendForm<CollegeMediaRecord>(`/api/college/media`, "POST", body);
}

export function getCollegeMedia(tenantId: string, mediaId: string) {
  return apiGet<CollegeMediaRecord>(`/api/college/media/${mediaId}`);
}

export function renameCollegeMedia(tenantId: string, mediaId: string, fileName: string) {
  return apiPatch<CollegeMediaRecord>(`/api/college/media/${mediaId}`, { fileName });
}

export function replaceCollegeMedia(tenantId: string, mediaId: string, file: File) {
  const body = new FormData();
  body.set("file", file);
  return apiSendForm<CollegeMediaRecord>(
    `/api/college/media/${mediaId}`,
    "PATCH",
    body,
  );
}

export function deleteCollegeMedia(tenantId: string, mediaId: string) {
  return apiDelete<CollegeMediaRecord>(`/api/college/media/${mediaId}`);
}
