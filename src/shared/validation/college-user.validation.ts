import { z } from "zod";

export const COLLEGE_USER_ROLES = [
  "Website Manager",
  "Administrator",
  "Admission",
  "Student Affairs",
] as const;

export type CollegeUserRole = (typeof COLLEGE_USER_ROLES)[number];

/** What each role gives, shown next to the role checkboxes. */
export const COLLEGE_USER_ROLE_HINTS: Record<CollegeUserRole, string> = {
  "Website Manager": "Website content, notices, media",
  Administrator: "Everything on the website, plus users",
  Admission: "Notices and media",
  "Student Affairs": "Contact, complaint, grievance, RTI and anti-ragging forms",
};

/**
 * A user can hold several roles. Older callers send one "role"; it becomes
 * a list of one. Duplicates are dropped and the order follows COLLEGE_USER_ROLES.
 */
const rolesSchema = z
  .array(z.enum(COLLEGE_USER_ROLES))
  .min(1, "Choose at least one role")
  .transform((roles) => COLLEGE_USER_ROLES.filter((role) => roles.includes(role)));

function withLegacyRole(value: unknown) {
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (record.roles === undefined && typeof record.role === "string") {
    const { role, ...rest } = record;
    return { ...rest, roles: [role] };
  }
  const rest = { ...record };
  delete rest.role;
  return rest;
}

export const COLLEGE_USER_DEPARTMENTS = [
  "Administration",
  "Academic Affairs",
  "Communications",
  "Admissions",
  "Student Affairs",
  "Research & Development",
  "Computer Science",
  "Library",
] as const;

export const COLLEGE_USER_STATUSES = ["active", "inactive"] as const;

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(255)
  .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
    message: "Enter a valid email",
  });

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(40, "Username is too long")
  .regex(/^[a-zA-Z0-9._-]+$/, "Use letters, numbers, dots, hyphens, or underscores");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const createCollegeUserSchema = z.preprocess(
  withLegacyRole,
  z.object({
    fullName: z.string().trim().min(1, "Full name is required").max(120),
    email: emailSchema,
    username: usernameSchema,
    password: passwordSchema,
    roles: rolesSchema,
    department: z.enum(COLLEGE_USER_DEPARTMENTS),
    status: z.enum(COLLEGE_USER_STATUSES).optional(),
  }),
);

export const updateCollegeUserSchema = z.preprocess(
  withLegacyRole,
  z
    .object({
      fullName: z.string().trim().min(1, "Full name is required").max(120).optional(),
      email: emailSchema.optional(),
      roles: rolesSchema.optional(),
      department: z.enum(COLLEGE_USER_DEPARTMENTS).optional(),
      status: z.enum(COLLEGE_USER_STATUSES).optional(),
      password: passwordSchema.optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field is required",
    }),
);

export const listCollegeUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(COLLEGE_USER_STATUSES).optional(),
});

export type CreateCollegeUserInput = z.output<typeof createCollegeUserSchema>;
export type UpdateCollegeUserInput = z.output<typeof updateCollegeUserSchema>;
export type ListCollegeUsersQuery = z.infer<typeof listCollegeUsersQuerySchema>;
