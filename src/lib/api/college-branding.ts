import { apiGet, apiPatch, apiPut } from "./http";

export type CollegeBrandingRecord = {
  id: string;
  tenantId: string;
  templateId: string;
  headerLayout: string;
  footerLayout: string;
  heroLayout: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  backgroundColor: string | null;
  textColor: string | null;
  headingFont: string | null;
  bodyFont: string | null;
  logoUrl: string | null;
  logoDarkUrl: string | null;
  faviconUrl: string | null;
  bannerUrl: string | null;
  noticeEnabled: boolean;
  noticeBackgroundColor: string | null;
  noticeTextColor: string | null;
  noticeMessage: string | null;
  noticeSpeed: string;
  createdAt: string;
  updatedAt: string;
};

export type UpsertCollegeBrandingPayload = {
  templateId: string;
  headerLayout: string;
  footerLayout: string;
  heroLayout?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  noticeEnabled: boolean;
  noticeBackgroundColor: string;
  noticeTextColor: string;
  noticeMessage: string;
  noticeSpeed: string;
};

function brandingPath(_tenantId: string) {
  return `/api/college/branding`;
}

export function getCollegeBranding(tenantId: string) {
  return apiGet<CollegeBrandingRecord | null>(brandingPath(tenantId));
}

export function upsertCollegeBranding(tenantId: string, payload: UpsertCollegeBrandingPayload) {
  return apiPut<CollegeBrandingRecord>(brandingPath(tenantId), payload);
}

export type UpdateCollegeBrandingPayload = Partial<UpsertCollegeBrandingPayload>;

export function patchCollegeBranding(tenantId: string, payload: UpdateCollegeBrandingPayload) {
  return apiPatch<CollegeBrandingRecord>(brandingPath(tenantId), payload);
}
