import { z } from "zod";

export const BRANDING_TEMPLATE_IDS = ["classic", "modern", "minimal", "research", "vibrant"] as const;
export const HEADER_LAYOUT_IDS = ["standard", "sidebar-left", "sidebar-right", "centered", "split", "minimal"] as const;
export const FOOTER_LAYOUT_IDS = ["simplified", "standard", "extended", "minimal"] as const;
export const HERO_LAYOUT_IDS = ["full-width", "split-notices"] as const;
export const NOTICE_SPEEDS = ["slow", "normal", "fast"] as const;

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Use a color in #RRGGBB form");

const fontName = z.string().trim().min(1, "Font is required").max(80);

const optionalHttpUrl = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  })
  .refine((value) => value === undefined || value === null || /^https?:\/\//i.test(value), {
    message: "Must be an http(s) URL",
  });

export const upsertCollegeBrandingSchema = z.object({
  templateId: z.enum(BRANDING_TEMPLATE_IDS),
  headerLayout: z.enum(HEADER_LAYOUT_IDS),
  footerLayout: z.enum(FOOTER_LAYOUT_IDS),
  /** Optional so older callers that send the full branding keep the saved choice. */
  heroLayout: z.enum(HERO_LAYOUT_IDS).optional(),
  primaryColor: hexColor,
  secondaryColor: hexColor,
  accentColor: hexColor,
  backgroundColor: hexColor,
  textColor: hexColor,
  headingFont: fontName,
  bodyFont: fontName,
  logoUrl: optionalHttpUrl,
  logoDarkUrl: optionalHttpUrl,
  faviconUrl: optionalHttpUrl,
  bannerUrl: optionalHttpUrl,
  noticeEnabled: z.boolean(),
  noticeBackgroundColor: hexColor,
  noticeTextColor: hexColor,
  noticeMessage: z.string().trim().max(500),
  noticeSpeed: z.enum(NOTICE_SPEEDS),
});

export const updateCollegeBrandingSchema = upsertCollegeBrandingSchema.partial();

export type UpsertCollegeBrandingInput = z.infer<typeof upsertCollegeBrandingSchema>;
export type UpdateCollegeBrandingInput = z.infer<typeof updateCollegeBrandingSchema>;
