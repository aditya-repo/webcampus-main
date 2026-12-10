import { cn } from "@/lib/cn";

/** Standard 2-column form grid (full width of parent). */
export const COLLEGE_FORM_GRID = "grid grid-cols-1 gap-2.5 sm:grid-cols-2";

/** Single column (e.g. profile/contact cards in a 2-column overview row). */
export const COLLEGE_FORM_GRID_SINGLE = "grid grid-cols-1 gap-2.5";

/** Span both columns on sm+ (long text fields). */
export const COLLEGE_FORM_SPAN_FULL = "sm:col-span-2";

export const COLLEGE_FORM_ACTIONS =
  "flex justify-end gap-2 border-t border-slate-100 pt-4";

export function collegeFormInputClass(hasError: boolean) {
  return cn(
    "mt-1 h-9 w-full rounded-lg border px-2.5 text-[13px] outline-none focus:border-slate-300",
    hasError ? "border-red-300 focus:border-red-400" : "border-slate-200",
  );
}

export function collegeFormTextareaClass(hasError: boolean) {
  return cn(
    "mt-1 w-full rounded-lg border px-2.5 py-2 text-[13px] outline-none focus:border-slate-300",
    hasError ? "border-red-300" : "border-slate-200",
  );
}

export const COLLEGE_FORM_LABEL = "text-[12px] font-medium text-slate-700";
