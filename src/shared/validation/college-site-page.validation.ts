import { z } from "zod";

import {
  normalizeCollegeSitePath,
  reservedCollegePathMessage,
} from "@/shared/reserved-site-paths";

import { noIndexSchema, seoDescriptionSchema, seoTitleSchema } from "./page-seo.validation";

const titleSchema = z.string().trim().min(1, "Title is required").max(200);
const slugSchema = z.string().trim().min(1, "Path is required").max(500);

function normalizeSlugInput(value: string) {
  const normalized = normalizeCollegeSitePath(value);
  if (!normalized) return null;
  return normalized;
}

function slugFieldSchema() {
  return slugSchema.superRefine((value, ctx) => {
    if (!value.startsWith("/")) {
      ctx.addIssue({ code: "custom", message: "Path must start with /", path: [] });
      return;
    }
    const reserved = reservedCollegePathMessage(value);
    if (reserved) {
      ctx.addIssue({ code: "custom", message: reserved, path: [] });
      return;
    }
    const normalized = normalizeSlugInput(value);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "Enter a valid path", path: [] });
    }
  });
}

const contentSchema = z.string().max(500_000).nullable().optional();

export const listCollegeSitePagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const createCollegeSitePageSchema = z
  .object({
    title: titleSchema,
    slug: slugFieldSchema(),
    content: contentSchema,
    seoTitle: seoTitleSchema,
    seoDescription: seoDescriptionSchema,
    noIndex: noIndexSchema,
  })
  .transform((value) => ({
    title: value.title,
    slug: normalizeSlugInput(value.slug) ?? value.slug,
    content: value.content ?? null,
    seoTitle: value.seoTitle ?? null,
    seoDescription: value.seoDescription ?? null,
    noIndex: value.noIndex ?? false,
  }));

export const updateCollegeSitePageSchema = z
  .object({
    title: titleSchema.optional(),
    slug: slugFieldSchema().optional(),
    content: contentSchema,
    seoTitle: seoTitleSchema,
    seoDescription: seoDescriptionSchema,
    noIndex: noIndexSchema,
  })
  .transform((value) => ({
    ...(value.seoTitle !== undefined ? { seoTitle: value.seoTitle } : {}),
    ...(value.seoDescription !== undefined ? { seoDescription: value.seoDescription } : {}),
    ...(value.noIndex !== undefined ? { noIndex: value.noIndex } : {}),
    ...(value.title !== undefined ? { title: value.title } : {}),
    ...(value.slug !== undefined
      ? { slug: normalizeSlugInput(value.slug) ?? value.slug }
      : {}),
    ...(value.content !== undefined ? { content: value.content } : {}),
  }));

export type ListCollegeSitePagesQuery = z.infer<typeof listCollegeSitePagesQuerySchema>;
export type CreateCollegeSitePageInput = z.infer<typeof createCollegeSitePageSchema>;
export type UpdateCollegeSitePageInput = z.infer<typeof updateCollegeSitePageSchema>;
