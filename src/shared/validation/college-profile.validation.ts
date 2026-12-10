import { z } from "zod";

function requiredMessage(label: string) {
  return `${label} is required`;
}

export const INSTITUTION_TYPE_VALUES = [
  "Government",
  "Government-Aided",
  "Private",
  "Autonomous",
  "Deemed University",
  "Central University",
  "State University",
  "Private University",
  "Constituent College",
  "Other",
] as const;

export const AFFILIATION_TYPE_VALUES = [
  "Affiliated",
  "Constituent",
  "Autonomous",
  "University Department",
  "Not Applicable",
  "Other",
] as const;

export const UNIVERSITY_NAME_VALUES = [
  "Patliputra University",
  "Magadh University",
] as const;

export type InstitutionType = (typeof INSTITUTION_TYPE_VALUES)[number];
export type AffiliationType = (typeof AFFILIATION_TYPE_VALUES)[number];
export type UniversityName = (typeof UNIVERSITY_NAME_VALUES)[number];

const optionalYear = z
  .number()
  .int()
  .min(1000, "Enter a valid year")
  .max(9999, "Enter a valid year")
  .optional()
  .nullable();

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().nullable();

const requiredText = (max: number, label: string) =>
  z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z.string().trim().min(1, requiredMessage(label)).max(max),
  );

const requiredYear = (label: string) =>
  z
    .union([z.number(), z.null()])
    .refine((value) => value !== null, { message: requiredMessage(label) })
    .transform((value) => value as number)
    .pipe(
      z
        .number()
        .int()
        .min(1000, "Enter a valid year")
        .max(9999, "Enter a valid year"),
    );

const requiredUrl = (label: string) =>
  z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z
      .string()
      .trim()
      .min(1, requiredMessage(label))
      .max(2048)
      .refine((value) => /^https?:\/\//i.test(value), {
        message: `${label} must be a valid http(s) URL`,
      }),
  );

const requiredEnum = <const T extends readonly [string, ...string[]]>(
  values: T,
  label: string,
) =>
  z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z
      .string()
      .trim()
      .min(1, requiredMessage(label))
      .pipe(z.enum(values, { error: `Select a valid ${label.toLowerCase()}` })),
  );

const optionalLongText = (max: number) =>
  z.string().trim().max(max).optional().nullable();

const profileFields = {
  collegeName: requiredText(255, "College name"),
  collegeNameHindi: optionalText(255),
  institutionType: requiredEnum(INSTITUTION_TYPE_VALUES, "Institution type"),
  affiliationType: requiredEnum(AFFILIATION_TYPE_VALUES, "Affiliation type"),
  universityName: requiredEnum(UNIVERSITY_NAME_VALUES, "University name"),
  affiliationSince: optionalYear,
  establishmentYear: requiredYear("Establishment year"),
  aisheCode: optionalText(50),
  officialWebsite: requiredUrl("Official website"),
  logoMediaId: z
    .string()
    .uuid("Logo media ID must be a valid UUID")
    .optional()
    .nullable(),
  aboutCollege: optionalLongText(8000),
  vision: optionalLongText(8000),
  motto: optionalLongText(2000),
  values: optionalLongText(8000),
  tagline: optionalText(255),
};

export const upsertCollegeProfileSchema = z.object(profileFields);

export const updateCollegeProfileSchema = z.object(profileFields).partial();

export type UpsertCollegeProfileInput = z.infer<typeof upsertCollegeProfileSchema>;
export type UpdateCollegeProfileInput = z.infer<typeof updateCollegeProfileSchema>;
