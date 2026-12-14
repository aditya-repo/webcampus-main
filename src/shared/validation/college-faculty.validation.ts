import { z } from "zod";

/** Keep in sync with the college app's copy of this file. */

/** Suggestions only; colleges can type their own values. */
export const FACULTY_DEPARTMENT_SUGGESTIONS = [
  "Science",
  "Social Science",
  "Humanity",
  "Commerce",
  "Language",
  "Education",
] as const;

export const FACULTY_DESIGNATION_SUGGESTIONS = [
  "Principal",
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "Guest Faculty",
  "Lecturer",
  "Librarian",
  "Lab Assistant",
  "Office Staff",
] as const;

/** Which list a member belongs to; each has its own public page and editor block. */
export const STAFF_TYPES = [
  { value: "teaching", label: "Teaching staff" },
  { value: "non-teaching", label: "Non-teaching staff" },
] as const;

export type StaffType = (typeof STAFF_TYPES)[number]["value"];

export const staffTypeSchema = z.enum(["teaching", "non-teaching"]);

export function staffTypeLabel(value: string | null | undefined) {
  return STAFF_TYPES.find((type) => type.value === value)?.label ?? STAFF_TYPES[0].label;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const requiredText = (label: string, max = 120) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

const optionalText = (label: string, max = 120) =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long`)
    .transform((value) => value || null)
    .nullable()
    .optional();

const optionalDate = (label: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || (DATE_PATTERN.test(value) && isRealDate(value)), {
      message: `Enter a valid ${label.toLowerCase()}`,
    })
    .transform((value) => value || null)
    .nullable()
    .optional();

const facultyFields = {
  fullName: requiredText("Name"),
  staffType: staffTypeSchema.optional(),
  photoMediaId: z
    .string()
    .trim()
    .max(80)
    .transform((value) => value || null)
    .nullable()
    .optional(),
  // Required for teaching staff only (checked below); non-teaching staff may leave it empty.
  subject: z.string().trim().max(80, "Subject is too long").optional(),
  department: requiredText("Department", 80),
  designation: requiredText("Designation", 80),
  qualification: optionalText("Qualification"),
  joiningDate: optionalDate("Joining date"),
  retirementDate: optionalDate("Retirement date"),
  isPublished: z.boolean().optional(),
};

function datesInOrder(value: { joiningDate?: string | null; retirementDate?: string | null }) {
  return !value.joiningDate || !value.retirementDate || value.retirementDate >= value.joiningDate;
}

const DATE_ORDER_ISSUE = {
  message: "Retirement date must be after the joining date",
  path: ["retirementDate"],
};

const SUBJECT_ISSUE = { message: "Subject is required", path: ["subject"] };

export const createFacultyMemberSchema = z
  .object(facultyFields)
  .refine((value) => value.staffType === "non-teaching" || Boolean(value.subject), SUBJECT_ISSUE)
  .refine(datesInOrder, DATE_ORDER_ISSUE);

export const updateFacultyMemberSchema = z
  .object(facultyFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: "At least one field is required" })
  .refine((value) => value.subject !== "" || value.staffType === "non-teaching", SUBJECT_ISSUE)
  .refine(datesInOrder, DATE_ORDER_ISSUE);

export const listFacultyMembersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
  department: z.string().trim().max(80).optional(),
  subject: z.string().trim().max(80).optional(),
  staffType: staffTypeSchema.optional(),
});

export type CreateFacultyMemberInput = z.infer<typeof createFacultyMemberSchema>;
export type UpdateFacultyMemberInput = z.infer<typeof updateFacultyMemberSchema>;
export type ListFacultyMembersQuery = z.infer<typeof listFacultyMembersQuerySchema>;
