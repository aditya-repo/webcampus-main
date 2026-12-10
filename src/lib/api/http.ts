import {
  parseApiErrorBody,
  type ApiErrorCode,
  type ApiValidationErrors,
} from "@/shared/api-error";

export class ApiError extends Error {
  status: number;
  code?: ApiErrorCode;
  errors?: ApiValidationErrors;

  constructor(
    status: number,
    message: string,
    options?: { code?: ApiErrorCode; errors?: ApiValidationErrors },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options?.code;
    this.errors = options?.errors;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const { message, code, errors } = parseApiErrorBody(payload);
    throw new ApiError(response.status, message, { code, errors });
  }

  return payload as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, { method: "GET", cache: "no-store" });
  return parseResponse<T>(response);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

export async function apiDelete<T>(path: string): Promise<T> {
  const response = await fetch(path, { method: "DELETE" });
  return parseResponse<T>(response);
}

export async function apiSendForm<T>(
  path: string,
  method: "POST" | "PATCH",
  body: FormData,
): Promise<T> {
  const response = await fetch(path, { method, body });
  return parseResponse<T>(response);
}
