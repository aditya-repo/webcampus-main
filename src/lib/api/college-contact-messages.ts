import type { ContactFormType } from "@/shared/validation/college-contact-message.validation";

import { apiGet } from "./http";

export type ContactMessageRecord = {
  id: string;
  tenantId: string;
  formType: ContactFormType;
  name: string;
  studentId: string | null;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  createdAt: string;
};

export type ContactMessageList = {
  data: ContactMessageRecord[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
  /** Messages per form, across all forms. */
  counts: Record<ContactFormType, number>;
};

export type ContactMessageListQuery = {
  formType?: ContactFormType;
  page?: number;
  pageSize?: number;
  search?: string;
};

const CONTACT_MESSAGES_PATH = "/api/college/contact-messages";

export function listContactMessages(query: ContactMessageListQuery = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return apiGet<ContactMessageList>(`${CONTACT_MESSAGES_PATH}${search ? `?${search}` : ""}`);
}
