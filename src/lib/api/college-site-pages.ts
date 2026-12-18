import { apiDelete, apiGet, apiPatch, apiPost } from "./http";

export type CollegeSitePageRecord = {
  id: string;
  tenantId: string;
  title: string;
  slug: string;
  content: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CollegeSitePageList = {
  data: CollegeSitePageRecord[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type CreateCollegeSitePagePayload = {
  title: string;
  slug: string;
  content?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
};

export type UpdateCollegeSitePagePayload = Partial<CreateCollegeSitePagePayload>;

function pagesPath(_tenantId: string) {
  return `/api/college/site-pages`;
}

export function listCollegeSitePages(
  tenantId: string,
  query: { page?: number; pageSize?: number } = {},
) {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));
  const search = params.toString();
  return apiGet<CollegeSitePageList>(`${pagesPath(tenantId)}${search ? `?${search}` : ""}`);
}

export function createCollegeSitePage(tenantId: string, payload: CreateCollegeSitePagePayload) {
  return apiPost<CollegeSitePageRecord>(pagesPath(tenantId), payload);
}

export function updateCollegeSitePage(
  tenantId: string,
  pageId: string,
  payload: UpdateCollegeSitePagePayload,
) {
  return apiPatch<CollegeSitePageRecord>(`${pagesPath(tenantId)}/${pageId}`, payload);
}

export function deleteCollegeSitePage(tenantId: string, pageId: string) {
  return apiDelete<CollegeSitePageRecord>(`${pagesPath(tenantId)}/${pageId}`);
}
