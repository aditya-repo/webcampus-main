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

export const courseItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1, "Course name is required").max(120),
  /** Free text, e.g. "4 Years (8 Semesters)". */
  duration: z.string().trim().max(80).default(""),
  /** Optional page the card links to, e.g. a course detail page. */
  href: z.string().trim().max(500).default(""),
  imageMediaId: z.string().trim().min(1).max(80).nullable().default(null),
});

export const coursesSchema = z.object({
  /** Off by default: the homepage shows the section only when a college turns it on. */
  enabled: z.boolean(),
  eyebrow: z.string().trim().max(60).default(""),
  sectionTitle: sectionTitle,
  subtitle: z.string().trim().max(200).default(""),
  items: z.array(courseItemSchema).max(24),
});

/** Badge colours for a leader's role; "primary" follows the college's theme colour. */
export const LEADER_BADGE_COLORS = [
  "primary",
  "red",
  "amber",
  "green",
  "cyan",
  "blue",
  "violet",
  "dark",
] as const;

export const leaderItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1, "Name is required").max(120),
  /** Shown in the badge, e.g. "Principal". */
  role: z.string().trim().min(1, "Role is required").max(120),
  badgeColor: z.enum(LEADER_BADGE_COLORS).default("primary"),
  photoMediaId: z.string().trim().min(1).max(80).nullable().default(null),
});

export const leadershipSchema = z.object({
  /** Off by default: the homepage shows the section only when a college turns it on. */
  enabled: z.boolean(),
  eyebrow: z.string().trim().max(60).default(""),
  sectionTitle: sectionTitle,
  subtitle: z.string().trim().max(200).default(""),
  items: z.array(leaderItemSchema).max(24),
});

/** The principal's message card on the homepage (photo comes from Media Uploads). */
export const principalMessageSchema = z.object({
  sectionTitle: z.string().trim().min(1, "Title is required").max(80).default("Principal's Message"),
  name: z.string().trim().max(120).default(""),
  designation: z.string().trim().max(120).default("Principal"),
  message: z.string().trim().max(4000).default(""),
  readMoreHref: z.string().trim().max(500).default(""),
});

export const homepageSectionsSchema = z
  .object({
    noticeUpdates: noticeUpdatesSchema.optional(),
    importantLinks: importantLinksSchema.optional(),
    footerLinks: footerLinksSchema.optional(),
    courses: coursesSchema.optional(),
    leadership: leadershipSchema.optional(),
    principalMessage: principalMessageSchema.optional(),
  })
  .refine(
    (value) => Object.values(value).some((section) => section !== undefined),
    { message: "At least one section is required" },
  );

export type NoticeUpdatesInput = z.infer<typeof noticeUpdatesSchema>;
export type ImportantLinksInput = z.infer<typeof importantLinksSchema>;
export type FooterLinksInput = z.infer<typeof footerLinksSchema>;
export type CourseItemInput = z.infer<typeof courseItemSchema>;
export type CoursesInput = z.infer<typeof coursesSchema>;
export type LeaderItemInput = z.infer<typeof leaderItemSchema>;
export type LeadershipInput = z.infer<typeof leadershipSchema>;
export type PrincipalMessageInput = z.infer<typeof principalMessageSchema>;
export type HomepageSectionsInput = z.infer<typeof homepageSectionsSchema>;
