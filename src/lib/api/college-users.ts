import { apiDelete, apiGet, apiPatch, apiPost } from "./http";

export type CollegeUserRecord = {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  username: string | null;
  /** The first of `roles`. */
  role: string;
  /** Every role; permissions are the union of these. */
  roles: string[];
  department: string;
  status: "active" | "inactive";
  invitePending: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CollegeUserSummary = {
  total: number;
  active: number;
  inactive: number;
  roleCount: number;
  departmentCount: number;
};

export type CollegeUserList = {
  data: CollegeUserRecord[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  summary: CollegeUserSummary;
};

export type CreateCollegeUserPayload = {
  fullName: string;
  email: string;
  username: string;
  password: string;
  roles: string[];
  department: string;
  status?: "active" | "inactive";
};

function usersPath(_tenantId: string) {
  return `/api/college/users`;
}

export function listCollegeUsers(
  tenantId: string,
  query: { page?: number; pageSize?: number; status?: "active" | "inactive" } = {},
) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));
  if (query.status) params.set("status", query.status);
  const search = params.toString();
  return apiGet<CollegeUserList>(`${usersPath(tenantId)}${search ? `?${search}` : ""}`);
}

export function createCollegeUser(tenantId: string, payload: CreateCollegeUserPayload) {
  return apiPost<CollegeUserRecord>(usersPath(tenantId), payload);
}

export function updateCollegeUser(
  tenantId: string,
  userId: string,
  payload: Partial<
    Pick<
      CollegeUserRecord,
      "fullName" | "email" | "roles" | "department" | "status"
    >
  > & { password?: string },
) {
  return apiPatch<CollegeUserRecord>(`${usersPath(tenantId)}/${userId}`, payload);
}

export function deleteCollegeUser(tenantId: string, userId: string) {
  return apiDelete<CollegeUserRecord>(`${usersPath(tenantId)}/${userId}`);
}
