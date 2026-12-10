import { apiGet, apiPatch, apiPut } from "./http";

export type CollegeProfileRecord = {
  id: string;
  tenantId: string;
  collegeName: string;
  collegeNameHindi: string | null;
  institutionType: string | null;
  affiliationType: string | null;
  universityName: string | null;
  affiliationSince: number | null;
  establishmentYear: number | null;
  aisheCode: string | null;
  officialWebsite: string | null;
  logoMediaId: string | null;
  aboutCollege: string | null;
  vision: string | null;
  motto: string | null;
  values: string | null;
  tagline: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UpsertCollegeProfilePayload = {
  collegeName: string;
  collegeNameHindi?: string | null;
  institutionType?: string | null;
  affiliationType?: string | null;
  universityName?: string | null;
  affiliationSince?: number | null;
  establishmentYear?: number | null;
  aisheCode?: string | null;
  officialWebsite?: string | null;
  logoMediaId?: string | null;
  aboutCollege?: string | null;
  vision?: string | null;
  motto?: string | null;
  values?: string | null;
  tagline?: string | null;
};

export type UpdateCollegeProfilePayload = Partial<UpsertCollegeProfilePayload>;

function collegeProfilePath(_tenantId: string) {
  return `/api/college/college-profile`;
}

export function getCollegeProfile(tenantId: string) {
  return apiGet<CollegeProfileRecord | null>(collegeProfilePath(tenantId));
}

export function upsertCollegeProfile(
  tenantId: string,
  payload: UpsertCollegeProfilePayload,
) {
  return apiPut<CollegeProfileRecord>(collegeProfilePath(tenantId), payload);
}

export function updateCollegeProfile(
  tenantId: string,
  payload: UpdateCollegeProfilePayload,
) {
  return apiPatch<CollegeProfileRecord>(collegeProfilePath(tenantId), payload);
}
