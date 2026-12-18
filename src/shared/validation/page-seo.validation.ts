import { z } from "zod";

/**
 * Search engine options a page can set. An empty title or description falls
 * back to the page's own title and the start of its content.
 */
export const SEO_TITLE_MAX = 70;
export const SEO_DESCRIPTION_MAX = 200;

function emptyToNull(value: string | null | undefined) {
  if (value === undefined) return undefined;
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

export const seoTitleSchema = z
  .string()
  .max(SEO_TITLE_MAX, `Keep the search title to ${SEO_TITLE_MAX} characters`)
  .nullable()
  .optional()
  .transform(emptyToNull);

export const seoDescriptionSchema = z
  .string()
  .max(SEO_DESCRIPTION_MAX, `Keep the search description to ${SEO_DESCRIPTION_MAX} characters`)
  .nullable()
  .optional()
  .transform(emptyToNull);

export const noIndexSchema = z.boolean().optional();
