import { z } from "zod";

/** Keep in sync with the college app's copy of this file. */

/**
 * The public forms a college website offers. They share the same fields and
 * are stored in one table; `formType` says which form a message came from.
 */
export const CONTACT_FORM_TYPES = [
  { slug: "contact", label: "Contact Us", path: "/contact" },
  { slug: "complaints", label: "Complaints", path: "/complaints" },
  { slug: "grievance", label: "Grievance", path: "/grievance" },
  { slug: "rti", label: "RTI", path: "/rti" },
  { slug: "anti-ragging", label: "Anti Ragging", path: "/anti-ragging" },
] as const;

export type ContactFormType = (typeof CONTACT_FORM_TYPES)[number]["slug"];
export type ContactFormTypeInfo = (typeof CONTACT_FORM_TYPES)[number];

const FORM_TYPE_SLUGS = CONTACT_FORM_TYPES.map((type) => type.slug) as [
  ContactFormType,
  ...ContactFormType[],
];

export const contactFormTypeSchema = z.enum(FORM_TYPE_SLUGS);

export function contactFormTypeBySlug(slug: string | null | undefined) {
  return CONTACT_FORM_TYPES.find((type) => type.slug === slug) ?? null;
}

/** The form a public page path shows, such as "/rti", or null. */
export function contactFormTypeByPath(path: string | null | undefined) {
  const lower = path?.toLowerCase();
  return CONTACT_FORM_TYPES.find((type) => type.path === lower) ?? null;
}

const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

/** Messages from the public forms. */
export const createContactMessageSchema = z.object({
  formType: contactFormTypeSchema.default("contact"),
  name: requiredText("Name", 120),
  studentId: z
    .string()
    .trim()
    .max(40, "College student ID is too long")
    .transform((value) => value || null)
    .nullable()
    .optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email ID is required")
    .max(160, "Email ID is too long")
    .email("Enter a valid email ID"),
  mobile: z
    .string()
    .trim()
    .min(1, "Mobile number is required")
    .regex(/^\+?[0-9][0-9\s-]{6,18}[0-9]$/, "Enter a valid mobile number")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Enter a valid mobile number"),
  subject: requiredText("Subject", 160),
  message: requiredText("Message", 5000).refine(
    (value) => value.length >= 5,
    "Message is too short",
  ),
});

export type CreateContactMessageInput = z.infer<typeof createContactMessageSchema>;

export const listContactMessagesQuerySchema = z.object({
  formType: contactFormTypeSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
});

export type ListContactMessagesQuery = z.infer<typeof listContactMessagesQuerySchema>;
