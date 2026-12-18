import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "./http";

export type CollegeNavItemRecord = {
  id: string;
  tenantId: string;
  parentId: string | null;
  label: string;
  itemType: "page" | "dropdown" | "external";
  slug: string | null;
  displayOrder: number;
  openInNewTab: boolean;
  visibility: "show" | "hide";
  icon: string | null;
  showIcon: boolean;
  content: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
  children: CollegeNavItemRecord[];
};

export type NavigationDocument = {
  items: CollegeNavItemRecord[];
  focusId?: string;
};

export type NavItemWritePayload = {
  label: string;
  itemType: CollegeNavItemRecord["itemType"];
  slug?: string | null;
  parentId?: string | null;
  displayOrder?: number;
  openInNewTab?: boolean;
  visibility?: CollegeNavItemRecord["visibility"];
  icon?: string | null;
  showIcon?: boolean;
  content?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  noIndex?: boolean;
};

function navigationPath(_tenantId: string) {
  return `/api/college/navigation`;
}

export function getNavigation(tenantId: string) {
  return apiGet<NavigationDocument>(navigationPath(tenantId));
}

export function createNavItem(tenantId: string, payload: NavItemWritePayload) {
  return apiPost<NavigationDocument>(`${navigationPath(tenantId)}/items`, payload);
}

export function updateNavItem(
  tenantId: string,
  itemId: string,
  payload: Partial<NavItemWritePayload>,
) {
  return apiPatch<NavigationDocument>(
    `${navigationPath(tenantId)}/items/${itemId}`,
    payload,
  );
}

export function deleteNavItem(tenantId: string, itemId: string) {
  return apiDelete<NavigationDocument>(`${navigationPath(tenantId)}/items/${itemId}`);
}

export function seedNavigation(tenantId: string) {
  return apiPost<NavigationDocument>(`${navigationPath(tenantId)}/seed`, {});
}

export function reorderNavigation(
  tenantId: string,
  payload: { parentId: string | null; orderedIds: string[] },
) {
  return apiPut<NavigationDocument>(`${navigationPath(tenantId)}/order`, payload);
}

export function getNavItemPageContent(tenantId: string, itemId: string) {
  return apiGet<{ content: string | null }>(
    `${navigationPath(tenantId)}/items/${itemId}`,
  );
}
