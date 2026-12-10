import toast from "react-hot-toast";

import { ApiError } from "@/lib/api/http";

export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (error instanceof ApiError) {
    const fieldMessage = Object.values(error.errors?.fieldErrors ?? {})
      .flat()
      .find((message) => Boolean(message));
    return fieldMessage || error.errors?.formErrors?.[0] || error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function toastError(error: unknown, fallback?: string) {
  toast.error(getErrorMessage(error, fallback ?? "Something went wrong"));
}

export function toastSuccess(message: string) {
  toast.success(message);
}
