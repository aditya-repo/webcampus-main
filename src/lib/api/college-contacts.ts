import { apiGet, apiPatch, apiPut } from "./http";

export type CollegeContactRecord = {
  id: string;
  tenantId: string;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  country: string | null;
  pinCode: string | null;
  phone: string | null;
  alternatePhone: string | null;
  email: string | null;
  admissionEmail: string | null;
  mapUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  updatedAt: string;
};

export type UpsertCollegeContactPayload = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  country?: string | null;
  pinCode?: string | null;
  phone?: string | null;
  alternatePhone?: string | null;
  email?: string | null;
  admissionEmail?: string | null;
  mapUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type UpdateCollegeContactPayload = Partial<UpsertCollegeContactPayload>;

function collegeContactPath(_tenantId: string) {
  return `/api/college/college-contact`;
}

export function getCollegeContact(tenantId: string) {
  return apiGet<CollegeContactRecord | null>(collegeContactPath(tenantId));
}

export function upsertCollegeContact(
  tenantId: string,
  payload: UpsertCollegeContactPayload,
) {
  return apiPut<CollegeContactRecord>(collegeContactPath(tenantId), payload);
}

export function updateCollegeContact(
  tenantId: string,
  payload: UpdateCollegeContactPayload,
) {
  return apiPatch<CollegeContactRecord>(collegeContactPath(tenantId), payload);
}
