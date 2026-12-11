import type { ZodError } from "zod";

export const API_ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_JSON: "INVALID_JSON",
  TENANT_NOT_FOUND: "TENANT_NOT_FOUND",
  TENANT_SLUG_CONFLICT: "TENANT_SLUG_CONFLICT",
  DOMAIN_NOT_FOUND: "DOMAIN_NOT_FOUND",
  DOMAIN_CONFLICT: "DOMAIN_CONFLICT",
  COLLEGE_PROFILE_NOT_FOUND: "COLLEGE_PROFILE_NOT_FOUND",
  COLLEGE_CONTACT_NOT_FOUND: "COLLEGE_CONTACT_NOT_FOUND",
  COLLEGE_BRANDING_NOT_FOUND: "COLLEGE_BRANDING_NOT_FOUND",
  NAV_ITEM_NOT_FOUND: "NAV_ITEM_NOT_FOUND",
  NAVIGATION_ALREADY_SEEDED: "NAVIGATION_ALREADY_SEEDED",
  COLLEGE_USER_NOT_FOUND: "COLLEGE_USER_NOT_FOUND",
  COLLEGE_USER_EMAIL_CONFLICT: "COLLEGE_USER_EMAIL_CONFLICT",
  COLLEGE_USER_USERNAME_CONFLICT: "COLLEGE_USER_USERNAME_CONFLICT",
  FACULTY_MEMBER_NOT_FOUND: "FACULTY_MEMBER_NOT_FOUND",
  MONITORING_ERROR_NOT_FOUND: "MONITORING_ERROR_NOT_FOUND",
  PUBLIC_SITE_NOT_FOUND: "PUBLIC_SITE_NOT_FOUND",
  MEDIA_NOT_FOUND: "MEDIA_NOT_FOUND",
  MEDIA_STORAGE_NOT_CONFIGURED: "MEDIA_STORAGE_NOT_CONFIGURED",
  MEDIA_STORAGE_ERROR: "MEDIA_STORAGE_ERROR",
  SITE_PAGE_NOT_FOUND: "SITE_PAGE_NOT_FOUND",
  SITE_PAGE_SLUG_CONFLICT: "SITE_PAGE_SLUG_CONFLICT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

export type ApiValidationErrors = {
  fieldErrors: Record<string, string[]>;
  formErrors: string[];
};

/** JSON error body returned by Route Handlers (422 uses `errors` for field/form messages). */
export type ApiErrorBody = {
  error: string;
  code?: ApiErrorCode;
  errors?: ApiValidationErrors;
};

export function zodToValidationErrors(error: ZodError): ApiValidationErrors {
  const flat = error.flatten();
  const fieldErrors: Record<string, string[]> = {};

  for (const [key, messages] of Object.entries(flat.fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      fieldErrors[key] = messages;
    }
  }

  return {
    fieldErrors,
    formErrors: flat.formErrors,
  };
}

export function isApiErrorBody(payload: unknown): payload is ApiErrorBody {
  return (
    payload !== null &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof (payload as ApiErrorBody).error === "string"
  );
}

export function parseApiErrorBody(payload: unknown): {
  message: string;
  code?: ApiErrorCode;
  errors?: ApiValidationErrors;
} {
  if (!isApiErrorBody(payload)) {
    return { message: "Request failed" };
  }

  return {
    message: payload.error,
    code: payload.code,
    errors: payload.errors,
  };
}
