import { apiDelete, apiGet, apiPatch, apiPost } from "./http";

export type FacultyMemberRecord = {
  id: string;
  tenantId: string;
  fullName: string;
  staffType: "teaching" | "non-teaching";
  photoMediaId: string | null;
  photoUrl: string | null;
  subject: string;
  department: string;
  designation: string;
  qualification: string | null;
  /** YYYY-MM-DD */
  joiningDate: string | null;
  /** YYYY-MM-DD */
  retirementDate: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FacultySummary = {
  total: number;
  published: number;
  teaching: number;
  nonTeaching: number;
  departments: string[];
  subjects: string[];
  designations: string[];
};

export type FacultyList = {
  data: FacultyMemberRecord[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
  summary: FacultySummary;
};

export type FacultyMemberPayload = {
  fullName: string;
  staffType: "teaching" | "non-teaching";
  photoMediaId: string | null;
  subject: string;
  department: string;
  designation: string;
  qualification: string | null;
  joiningDate: string | null;
  retirementDate: string | null;
  isPublished: boolean;
};

export type FacultyListQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
  department?: string;
  subject?: string;
  staffType?: "teaching" | "non-teaching";
};

const FACULTY_PATH = "/api/college/faculty";

export function listFacultyMembers(query: FacultyListQuery = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return apiGet<FacultyList>(`${FACULTY_PATH}${search ? `?${search}` : ""}`);
}

export function createFacultyMember(payload: FacultyMemberPayload) {
  return apiPost<FacultyMemberRecord>(FACULTY_PATH, payload);
}

export function updateFacultyMember(facultyId: string, payload: Partial<FacultyMemberPayload>) {
  return apiPatch<FacultyMemberRecord>(`${FACULTY_PATH}/${encodeURIComponent(facultyId)}`, payload);
}

export function deleteFacultyMember(facultyId: string) {
  return apiDelete<{ id: string }>(`${FACULTY_PATH}/${encodeURIComponent(facultyId)}`);
}
