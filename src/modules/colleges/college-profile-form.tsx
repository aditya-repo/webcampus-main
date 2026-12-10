"use client";

import { useEffect, useState, type FormEvent } from "react";

import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import {
  upsertCollegeProfile,
  type CollegeProfileRecord,
} from "@/lib/api/college-profiles";
import { toastSuccess } from "@/lib/toast";
import { zodFieldErrorsToState } from "@/lib/validation/zod-form-errors";
import {
  AFFILIATION_TYPE_VALUES,
  INSTITUTION_TYPE_VALUES,
  UNIVERSITY_NAME_VALUES,
  upsertCollegeProfileSchema,
} from "@/shared/validation/college-profile.validation";

import { CollegeFormInput, CollegeFormSelect, CollegeFormTextarea } from "./college-form-field";
import {
  COLLEGE_FORM_ACTIONS,
  COLLEGE_FORM_GRID,
  COLLEGE_FORM_GRID_SINGLE,
  COLLEGE_FORM_SPAN_FULL,
} from "./college-form-layout";

type CollegeProfileFormProps = {
  tenantId: string;
  fallbackCollegeName: string;
  initial: CollegeProfileRecord | null;
  onSaved: (profile: CollegeProfileRecord) => void;
  /** Use `single` when the form sits in a half-width column beside contact. */
  fieldGrid?: "default" | "single";
};

type FormState = {
  collegeName: string;
  collegeNameHindi: string;
  institutionType: string;
  affiliationType: string;
  universityName: string;
  affiliationSince: string;
  establishmentYear: string;
  aisheCode: string;
  officialWebsite: string;
  logoMediaId: string;
  motto: string;
  tagline: string;
  aboutCollege: string;
  vision: string;
  values: string;
};

function emptyOptionalText(value: string | null | undefined) {
  return value ?? "";
}

function toFormState(
  initial: CollegeProfileRecord | null,
  fallbackCollegeName: string,
): FormState {
  return {
    collegeName: initial?.collegeName ?? fallbackCollegeName,
    collegeNameHindi: initial?.collegeNameHindi ?? "",
    institutionType: initial?.institutionType ?? "",
    affiliationType: initial?.affiliationType ?? "",
    universityName: initial?.universityName ?? "",
    affiliationSince: initial?.affiliationSince?.toString() ?? "",
    establishmentYear: initial?.establishmentYear?.toString() ?? "",
    aisheCode: initial?.aisheCode ?? "",
    officialWebsite: initial?.officialWebsite ?? "",
    logoMediaId: initial?.logoMediaId ?? "",
    aboutCollege: emptyOptionalText(initial?.aboutCollege),
    vision: emptyOptionalText(initial?.vision),
    motto: emptyOptionalText(initial?.motto),
    values: emptyOptionalText(initial?.values),
    tagline: initial?.tagline ?? "",
  };
}

function parseOptionalYear(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const year = Number(trimmed);
  return Number.isInteger(year) ? year : null;
}

export function CollegeProfileForm({
  tenantId,
  fallbackCollegeName,
  initial,
  onSaved,
  fieldGrid = "default",
}: CollegeProfileFormProps) {
  const gridClass =
    fieldGrid === "single" ? COLLEGE_FORM_GRID_SINGLE : COLLEGE_FORM_GRID;
  const [form, setForm] = useState(() => toFormState(initial, fallbackCollegeName));
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setForm(toFormState(initial, fallbackCollegeName));
  }, [initial, fallbackCollegeName]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    const payload = {
      collegeName: form.collegeName.trim(),
      collegeNameHindi: form.collegeNameHindi.trim() || null,
      institutionType: form.institutionType.trim() || null,
      affiliationType: form.affiliationType.trim() || null,
      universityName: form.universityName.trim() || null,
      affiliationSince: parseOptionalYear(form.affiliationSince),
      establishmentYear: parseOptionalYear(form.establishmentYear),
      aisheCode: form.aisheCode.trim() || null,
      officialWebsite: form.officialWebsite.trim() || null,
      logoMediaId: form.logoMediaId.trim() || null,
      aboutCollege: form.aboutCollege.trim() || null,
      vision: form.vision.trim() || null,
      motto: form.motto.trim() || null,
      values: form.values.trim() || null,
      tagline: form.tagline.trim() || null,
    };

    const parsed = upsertCollegeProfileSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrorsToState(parsed.error));
      setFormError("Please fix the highlighted fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const saved = await upsertCollegeProfile(tenantId, parsed.data);
      toastSuccess(initial ? "Profile updated" : "Profile created");
      onSaved(saved);
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        setFormError,
        fallback: "Could not save profile",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {formError}
        </p>
      )}

      <div className={gridClass}>
        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="College name"
          required
          value={form.collegeName}
          onChange={(e) => updateField("collegeName", e.target.value)}
          error={fieldErrors.collegeName}
        />

        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="College name (Hindi)"
          value={form.collegeNameHindi}
          onChange={(e) => updateField("collegeNameHindi", e.target.value)}
          error={fieldErrors.collegeNameHindi}
        />

        <CollegeFormSelect
          label="Institution type"
          required
          value={form.institutionType}
          onChange={(e) => updateField("institutionType", e.target.value)}
          options={INSTITUTION_TYPE_VALUES}
          error={fieldErrors.institutionType}
        />

        <CollegeFormSelect
          label="Affiliation type"
          required
          value={form.affiliationType}
          onChange={(e) => updateField("affiliationType", e.target.value)}
          options={AFFILIATION_TYPE_VALUES}
          error={fieldErrors.affiliationType}
        />

        <CollegeFormSelect
          className={COLLEGE_FORM_SPAN_FULL}
          label="University name"
          required
          value={form.universityName}
          onChange={(e) => updateField("universityName", e.target.value)}
          options={UNIVERSITY_NAME_VALUES}
          error={fieldErrors.universityName}
        />

        <CollegeFormInput
          label="Affiliation since (year)"
          type="number"
          inputMode="numeric"
          min={1000}
          max={9999}
          value={form.affiliationSince}
          onChange={(e) => updateField("affiliationSince", e.target.value)}
          error={fieldErrors.affiliationSince}
        />

        <CollegeFormInput
          label="Establishment year"
          required
          type="number"
          inputMode="numeric"
          min={1000}
          max={9999}
          value={form.establishmentYear}
          onChange={(e) => updateField("establishmentYear", e.target.value)}
          error={fieldErrors.establishmentYear}
        />

        <CollegeFormInput
          label="AISHE code"
          value={form.aisheCode}
          onChange={(e) => updateField("aisheCode", e.target.value)}
          maxLength={50}
          error={fieldErrors.aisheCode}
        />

        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="Official website"
          required
          type="url"
          value={form.officialWebsite}
          onChange={(e) => updateField("officialWebsite", e.target.value)}
          error={fieldErrors.officialWebsite}
        />

        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="Logo media ID"
          value={form.logoMediaId}
          onChange={(e) => updateField("logoMediaId", e.target.value)}
          error={fieldErrors.logoMediaId}
        />

        <CollegeFormTextarea
          className={COLLEGE_FORM_SPAN_FULL}
          label="About college"
          value={form.aboutCollege}
          onChange={(e) => updateField("aboutCollege", e.target.value)}
          rows={5}
          error={fieldErrors.aboutCollege}
        />

        <CollegeFormTextarea
          className={COLLEGE_FORM_SPAN_FULL}
          label="Vision"
          value={form.vision}
          onChange={(e) => updateField("vision", e.target.value)}
          rows={4}
          error={fieldErrors.vision}
        />

        <CollegeFormTextarea
          className={COLLEGE_FORM_SPAN_FULL}
          label="Motto"
          value={form.motto}
          onChange={(e) => updateField("motto", e.target.value)}
          rows={2}
          error={fieldErrors.motto}
        />

        <CollegeFormTextarea
          className={COLLEGE_FORM_SPAN_FULL}
          label="Values"
          value={form.values}
          onChange={(e) => updateField("values", e.target.value)}
          rows={4}
          error={fieldErrors.values}
        />

        <CollegeFormTextarea
          className={COLLEGE_FORM_SPAN_FULL}
          label="Tagline"
          value={form.tagline}
          onChange={(e) => updateField("tagline", e.target.value)}
          maxLength={255}
          rows={2}
          error={fieldErrors.tagline}
        />
      </div>

      <div className={COLLEGE_FORM_ACTIONS}>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => setForm(toFormState(initial, fallbackCollegeName))}
          className="h-9 rounded-lg border border-slate-200 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-9 rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Saving…" : initial ? "Save profile" : "Create profile"}
        </button>
      </div>
    </form>
  );
}
