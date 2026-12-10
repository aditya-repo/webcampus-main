import { z } from "zod";

export const COLLEGE_USER_ROLES = [
  "Website Manager",
  "Administrator",
  "Admission",
] as const;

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

export const createCollegeUserSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  email: emailSchema,
  username: usernameSchema,
  password: passwordSchema,
  role: z.enum(COLLEGE_USER_ROLES),
  department: z.enum(COLLEGE_USER_DEPARTMENTS),
  status: z.enum(COLLEGE_USER_STATUSES).optional(),
});

export const updateCollegeUserSchema = z
  .object({
    fullName: z.string().trim().min(1, "Full name is required").max(120).optional(),
    email: emailSchema.optional(),
    role: z.enum(COLLEGE_USER_ROLES).optional(),
    department: z.enum(COLLEGE_USER_DEPARTMENTS).optional(),
    status: z.enum(COLLEGE_USER_STATUSES).optional(),
    password: passwordSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export const listCollegeUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(COLLEGE_USER_STATUSES).optional(),
});

export type CreateCollegeUserInput = z.infer<typeof createCollegeUserSchema>;
export type UpdateCollegeUserInput = z.infer<typeof updateCollegeUserSchema>;
export type ListCollegeUsersQuery = z.infer<typeof listCollegeUsersQuerySchema>;
