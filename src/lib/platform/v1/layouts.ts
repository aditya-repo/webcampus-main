/**
 * Layouts this college website can render.
 * Keep these ids in sync with webcampus-admin `src/modules/colleges/layout-catalog.ts`.
 * Anything else published by the control plane falls back to these until that UI exists.
 */
export const IMPLEMENTED_TEMPLATE_ID = "classic";
export const IMPLEMENTED_HEADER_LAYOUT = "standard";
export const IMPLEMENTED_FOOTER_LAYOUT = "extended";
export const HERO_LAYOUTS = ["full-width", "split-notices"] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

const HEADER_LAYOUTS = new Set([IMPLEMENTED_HEADER_LAYOUT]);
const FOOTER_LAYOUTS = new Set([IMPLEMENTED_FOOTER_LAYOUT]);
const TEMPLATES = new Set([IMPLEMENTED_TEMPLATE_ID]);

function implemented<T extends string>(published: string | null | undefined, allowed: Set<string>, fallback: T): T {
  return (published && allowed.has(published) ? published : fallback) as T;
}

export function resolveImplementedLayout(branding: {
  templateId?: string | null;
  headerLayout?: string | null;
  footerLayout?: string | null;
  heroLayout?: string | null;
} | null) {
  return {
    templateId: implemented(branding?.templateId, TEMPLATES, IMPLEMENTED_TEMPLATE_ID),
    headerLayout: implemented(branding?.headerLayout, HEADER_LAYOUTS, IMPLEMENTED_HEADER_LAYOUT),
    footerLayout: implemented(branding?.footerLayout, FOOTER_LAYOUTS, IMPLEMENTED_FOOTER_LAYOUT),
    heroLayout: implemented<HeroLayout>(branding?.heroLayout, new Set(HERO_LAYOUTS), "full-width"),
  };
}
