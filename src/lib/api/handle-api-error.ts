import toast from "react-hot-toast";
import { ZodError } from "zod";

import { getErrorMessage, toastError } from "@/lib/toast";
import { API_ERROR_CODES, zodToValidationErrors } from "@/shared/api-error";

import { ApiError } from "./http";

export type FieldErrorsState = Record<string, string | undefined>;

function firstFieldErrorMessages(errors: FieldErrorsState): string[] {
  return Object.values(errors).filter(
    (message): message is string => Boolean(message),
  );
}

/** Non-form API failures: show a toast (and optional callback). */
export function handleGlobalApiError(
  error: unknown,
  fallback = "Something went wrong",
) {
  toastError(error, fallback);
}

/**
 * Form submit failures: map 422 field errors inline, banner for form-level errors,
 * toast for global-only failures and summaries when appropriate.
 */
export function handleFormApiError(
  error: unknown,
  options: {
    setFieldErrors: (errors: FieldErrorsState) => void;
    setFormError?: (message: string | null) => void;
    fallback?: string;
  },
) {
  const { setFieldErrors, setFormError, fallback = "Could not save" } = options;

  if (error instanceof ApiError && error.code === API_ERROR_CODES.DOMAIN_CONFLICT) {
    setFieldErrors({ domain: error.message });
    setFormError?.(null);
    toast.error(error.message);
    return;
  }

  if (error instanceof ApiError && error.code === API_ERROR_CODES.TENANT_SLUG_CONFLICT) {
    setFieldErrors({ slug: error.message });
    setFormError?.(null);
    toast.error(error.message);
    return;
  }

  if (error instanceof ApiError && error.code === API_ERROR_CODES.COLLEGE_USER_EMAIL_CONFLICT) {
    const message = error.errors?.fieldErrors.email?.[0] ?? error.message;
    setFieldErrors({ email: message });
    setFormError?.(null);
    return;
  }

  if (error instanceof ApiError && error.code === API_ERROR_CODES.COLLEGE_USER_USERNAME_CONFLICT) {
    const message = error.errors?.fieldErrors.username?.[0] ?? error.message;
    setFieldErrors({ username: message });
    setFormError?.(null);
    return;
  }

  if (error instanceof ApiError && error.code === API_ERROR_CODES.SITE_PAGE_SLUG_CONFLICT) {
    setFieldErrors({ slug: error.message });
    setFormError?.(null);
    return;
  }

  if (error instanceof ZodError) {
    const next: FieldErrorsState = {};
    for (const [field, messages] of Object.entries(zodToValidationErrors(error).fieldErrors)) {
      if (messages[0]) next[field] = messages[0];
    }
    setFieldErrors(next);
    setFormError?.(null);
    return;
  }

  if (error instanceof ApiError && error.isValidationError && error.errors) {
    const next: FieldErrorsState = {};
    for (const [field, messages] of Object.entries(error.errors.fieldErrors)) {
      if (messages[0]) next[field] = messages[0];
    }
    setFieldErrors(next);

    const formMessage = error.errors.formErrors[0] ?? null;
    setFormError?.(formMessage);

    if (formMessage) {
      toast.error(formMessage);
      return;
    }

    const fieldMessages = firstFieldErrorMessages(next);
    if (fieldMessages.length > 0) {
      return;
    }

    toast.error(error.message);
    return;
  }

  setFieldErrors({});
  setFormError?.(null);
  toastError(error, fallback);
}

export { getErrorMessage };
