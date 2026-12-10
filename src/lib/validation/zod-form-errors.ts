import type { ZodError } from "zod";

import type { FieldErrorsState } from "@/lib/api/handle-api-error";

export function zodFieldErrorsToState(error: ZodError): FieldErrorsState {
  const flat = error.flatten().fieldErrors;
  const next: FieldErrorsState = {};

  for (const [field, messages] of Object.entries(flat)) {
    const message = Array.isArray(messages) ? messages[0] : undefined;
    if (message) next[field] = message;
  }

  return next;
}
