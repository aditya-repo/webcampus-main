import { z } from "zod";

function requiredMessage(label: string) {
  return `${label} is required`;
}

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().nullable();

const requiredText = (max: number, label: string) =>
  z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z.string().trim().min(1, requiredMessage(label)).max(max),
  );

const optionalLongText = z.string().trim().optional().nullable();

const requiredEmail = (label: string) =>
  z.preprocess(
    (value) => (value === null || value === undefined ? "" : value),
    z
      .string()
      .trim()
      .min(1, requiredMessage(label))
      .max(255)
      .email("Invalid email address"),
  );

const optionalEmail = z
  .string()
  .trim()
  .max(255)
  .optional()
  .nullable()
  .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
    message: "Invalid email address",
  });

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .nullable()
  .refine(
    (value) => !value || /^https?:\/\//i.test(value),
    { message: "Map URL must be a valid http(s) URL" },
  );

const optionalLatitude = z.number().min(-90).max(90).optional().nullable();
const optionalLongitude = z.number().min(-180).max(180).optional().nullable();

const contactFields = {
  addressLine1: requiredText(2048, "Address line 1"),
  addressLine2: optionalLongText,
  city: requiredText(100, "City"),
  district: optionalText(100),
  state: requiredText(100, "State"),
  country: requiredText(100, "Country"),
  pinCode: requiredText(10, "PIN code"),
  phone: requiredText(50, "Phone"),
  alternatePhone: optionalText(50),
  email: requiredEmail("Email"),
  admissionEmail: optionalEmail,
  mapUrl: optionalUrl,
  latitude: optionalLatitude,
  longitude: optionalLongitude,
};

export const upsertCollegeContactSchema = z.object(contactFields);

export const updateCollegeContactSchema = z.object(contactFields).partial();

export type UpsertCollegeContactInput = z.infer<typeof upsertCollegeContactSchema>;
export type UpdateCollegeContactInput = z.infer<typeof updateCollegeContactSchema>;
