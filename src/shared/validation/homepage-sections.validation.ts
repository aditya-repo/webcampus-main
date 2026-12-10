import { z } from "zod";

const sectionTitle = z.string().trim().min(1).max(80);
const hrefSchema = z.string().trim().min(1).max(500);
const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const NOTICE_LINK_KINDS = ["url", "document"] as const;

export const noticeItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    adNo: z
      .string()
      .trim()
      .min(1, "Ad no. is required")
      .max(12, "Keep ad no. short (12 characters max)")
      .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers, or hyphens"),
    title: z.string().trim().min(1).max(200),
    date: isoDate,
    linkKind: z.enum(NOTICE_LINK_KINDS).default("url"),
    href: z.string().trim().max(500).default(""),
    mediaId: z.string().trim().max(80).nullable().optional(),
    mediaFileName: z.string().trim().max(200).nullable().optional(),
    isNew: z.boolean().optional(),
    publishedAt: z.string().datetime().optional(),
  })
  .superRefine((item, ctx) => {
    if (item.linkKind === "url") {
      if (!item.href.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Link URL is required",
          path: ["href"],
        });
      }
      return;
    }
    if (!item.mediaId?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Choose a document",
        path: ["mediaId"],
      });
    }
  });

export const noticeUpdatesSchema = z.object({
  sectionTitle: sectionTitle,
  viewAllLabel: z.string().trim().min(1).max(40),
  viewAllHref: hrefSchema,
  items: z.array(noticeItemSchema).max(20),
});

export const importantLinkSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  href: hrefSchema,
  icon: z.enum(["user", "document", "calendar", "link"]),
});

export const importantLinksSchema = z.object({
  sectionTitle: sectionTitle,
  links: z.array(importantLinkSchema).max(20),
});

export const footerLinkSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1, "Title is required").max(80),
  href: hrefSchema,
});

export const footerLinkColumnSchema = z.object({
  title: sectionTitle,
  links: z.array(footerLinkSchema).max(12),
});

export const footerLinksSchema = z.object({
  quickLinks: footerLinkColumnSchema,
  importantLinks: footerLinkColumnSchema,
});

export const homepageSectionsSchema = z
  .object({
    noticeUpdates: noticeUpdatesSchema.optional(),
    importantLinks: importantLinksSchema.optional(),
    footerLinks: footerLinksSchema.optional(),
  })
  .refine((value) => value.noticeUpdates || value.importantLinks || value.footerLinks, {
    message: "At least one section is required",
  });

export type NoticeUpdatesInput = z.infer<typeof noticeUpdatesSchema>;
export type ImportantLinksInput = z.infer<typeof importantLinksSchema>;
export type FooterLinksInput = z.infer<typeof footerLinksSchema>;
export type HomepageSectionsInput = z.infer<typeof homepageSectionsSchema>;
