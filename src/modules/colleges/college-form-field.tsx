"use client";

import {
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

import { cn } from "@/lib/cn";

const LABEL_TRANSITION =
  "transition-all duration-200 ease-out motion-reduce:transition-none";

function formatLabel(label: string, required?: boolean) {
  return required ? `${label} *` : label;
}

type FieldShellProps = {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
  controlFilled: boolean;
  multiline?: boolean;
};

function fieldsetShellClass(hasError: boolean) {
  return cn(
    "group relative min-w-0 rounded-lg border bg-white px-2 pb-1 pt-2 transition-colors duration-200",
    hasError
      ? "border-red-300 focus-within:border-red-400"
      : "border-slate-200 focus-within:border-slate-400",
  );
}

function floatingLabelClass(
  hasError: boolean,
  filled: boolean,
  multiline?: boolean,
) {
  const raised = filled;

  return cn(
    "pointer-events-none absolute left-2 z-[2] max-w-[calc(100%-1rem)] truncate bg-white px-0.5 font-medium leading-none",
    LABEL_TRANSITION,
    multiline
      ? cn(
          raised
            ? "top-0 -translate-y-1/2 text-[10px]"
            : cn(
                "top-2 translate-y-0 text-[12px]",
                "group-focus-within:top-0 group-focus-within:-translate-y-1/2 group-focus-within:text-[10px]",
              ),
        )
      : cn(
          raised
            ? "top-0 -translate-y-1/2 text-[10px]"
            : cn(
                "top-1/2 -translate-y-1/2 text-[12px]",
                "group-focus-within:top-0 group-focus-within:-translate-y-1/2 group-focus-within:text-[10px]",
              ),
        ),
    hasError
      ? raised
        ? "text-red-600"
        : "text-red-400 group-focus-within:text-red-600"
      : raised
        ? "text-slate-500"
        : "text-slate-400 group-focus-within:text-slate-500",
  );
}

function FieldShell({
  label,
  required,
  error,
  className,
  children,
  controlFilled,
  multiline,
}: FieldShellProps) {
  const hasError = Boolean(error);
  const displayLabel = formatLabel(label, required);

  return (
    <div className={className}>
      <fieldset
        className={cn(fieldsetShellClass(hasError), "cursor-text")}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            const control = event.currentTarget.querySelector<HTMLElement>(
              "input, textarea, select",
            );
            control?.focus();
          }
        }}
      >
        <span className={floatingLabelClass(hasError, controlFilled, multiline)} aria-hidden="true">
          {displayLabel}
        </span>
        {children}
      </fieldset>
      {error ? (
        <p className="mt-1 text-[11px] text-red-600" role="alert">{error}</p>
      ) : null}
    </div>
  );
}

function isFilledValue(value: string | number | readonly string[] | undefined) {
  if (value === undefined || value === null) return false;
  if (typeof value === "number") return !Number.isNaN(value);
  if (Array.isArray(value)) return value.length > 0;
  return String(value).trim().length > 0;
}

const inputControlClass =
  "relative z-[1] h-7 w-full border-0 bg-transparent p-0 text-[12.5px] leading-tight text-slate-900 outline-none placeholder:text-transparent";

const textareaControlClass =
  "relative z-[1] min-h-[44px] w-full resize-y border-0 bg-transparent p-0 text-[12.5px] leading-snug text-slate-900 outline-none placeholder:text-transparent";

const selectControlClass =
  "relative z-[1] h-7 w-full cursor-pointer appearance-none border-0 bg-transparent bg-[length:12px_12px] bg-[right_0.1rem_center] bg-no-repeat p-0 pr-5 text-[12.5px] leading-tight text-slate-900 outline-none";

type CollegeFormInputProps = {
  label: string;
  error?: string;
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function CollegeFormInput({
  label,
  error,
  className,
  id: idProp,
  value,
  required,
  ...props
}: CollegeFormInputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const filled = isFilledValue(value);

  return (
    <FieldShell
      label={label}
      required={required}
      error={error}
      className={className}
      controlFilled={filled}
    >
      <input
        id={id}
        value={value}
        placeholder=" "
        aria-label={label}
        aria-required={required}
        required={required}
        aria-invalid={Boolean(error)}
        className={inputControlClass}
        {...props}
      />
    </FieldShell>
  );
}

type CollegeFormTextareaProps = {
  label: string;
  error?: string;
  className?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function CollegeFormTextarea({
  label,
  error,
  className,
  id: idProp,
  value,
  required,
  rows = 2,
  ...props
}: CollegeFormTextareaProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const filled = isFilledValue(value);

  return (
    <FieldShell
      label={label}
      required={required}
      error={error}
      className={className}
      controlFilled={filled}
      multiline
    >
      <textarea
        id={id}
        value={value}
        rows={rows}
        placeholder=" "
        aria-label={label}
        aria-required={required}
        required={required}
        aria-invalid={Boolean(error)}
        className={textareaControlClass}
        {...props}
      />
    </FieldShell>
  );
}

type CollegeFormSelectProps = {
  label: string;
  error?: string;
  className?: string;
  options: readonly string[];
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "children">;

export function CollegeFormSelect({
  label,
  error,
  className,
  id: idProp,
  value,
  required,
  options,
  ...props
}: CollegeFormSelectProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const filled = isFilledValue(value);
  const current = typeof value === "string" ? value : "";
  const selectOptions =
    current && !options.some((option) => option === current)
      ? [current, ...options]
      : options;

  return (
    <FieldShell
      label={label}
      required={required}
      error={error}
      className={className}
      controlFilled={filled}
    >
      <select
        {...props}
        id={id}
        value={value}
        aria-label={label}
        aria-required={required}
        required={required}
        aria-invalid={Boolean(error)}
        className={selectControlClass}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
        }}
      >
        <option value="" />
        {selectOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
