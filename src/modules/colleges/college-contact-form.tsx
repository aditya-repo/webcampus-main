"use client";

import { useEffect, useState, type FormEvent } from "react";

import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import {
  upsertCollegeContact,
  type CollegeContactRecord,
} from "@/lib/api/college-contacts";
import { toastSuccess } from "@/lib/toast";
import { zodFieldErrorsToState } from "@/lib/validation/zod-form-errors";
import { upsertCollegeContactSchema } from "@/shared/validation/college-contact.validation";

import { CollegeFormInput } from "./college-form-field";
import {
  COLLEGE_FORM_ACTIONS,
  COLLEGE_FORM_GRID,
  COLLEGE_FORM_GRID_SINGLE,
  COLLEGE_FORM_SPAN_FULL,
} from "./college-form-layout";

type CollegeContactFormProps = {
  tenantId: string;
  initial: CollegeContactRecord | null;
  onSaved: (contact: CollegeContactRecord) => void;
  fieldGrid?: "default" | "single";
};

type FormState = {
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  country: string;
  pinCode: string;
  phone: string;
  alternatePhone: string;
  email: string;
  admissionEmail: string;
  mapUrl: string;
  latitude: string;
  longitude: string;
};

function toFormState(initial: CollegeContactRecord | null): FormState {
  return {
    addressLine1: initial?.addressLine1 ?? "",
    addressLine2: initial?.addressLine2 ?? "",
    city: initial?.city ?? "",
    district: initial?.district ?? "",
    state: initial?.state ?? "",
    country: initial?.country ?? "India",
    pinCode: initial?.pinCode ?? "",
    phone: initial?.phone ?? "",
    alternatePhone: initial?.alternatePhone ?? "",
    email: initial?.email ?? "",
    admissionEmail: initial?.admissionEmail ?? "",
    mapUrl: initial?.mapUrl ?? "",
    latitude: initial?.latitude?.toString() ?? "",
    longitude: initial?.longitude?.toString() ?? "",
  };
}

function parseCoordinate(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

export function CollegeContactForm({
  tenantId,
  initial,
  onSaved,
  fieldGrid = "default",
}: CollegeContactFormProps) {
  const gridClass =
    fieldGrid === "single" ? COLLEGE_FORM_GRID_SINGLE : COLLEGE_FORM_GRID;
  const [form, setForm] = useState(() => toFormState(initial));
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setForm(toFormState(initial));
  }, [initial]);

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
      addressLine1: form.addressLine1.trim() || null,
      addressLine2: form.addressLine2.trim() || null,
      city: form.city.trim() || null,
      district: form.district.trim() || null,
      state: form.state.trim() || null,
      country: form.country.trim() || null,
      pinCode: form.pinCode.trim() || null,
      phone: form.phone.trim() || null,
      alternatePhone: form.alternatePhone.trim() || null,
      email: form.email.trim() || null,
      admissionEmail: form.admissionEmail.trim() || null,
      mapUrl: form.mapUrl.trim() || null,
      latitude: parseCoordinate(form.latitude),
      longitude: parseCoordinate(form.longitude),
    };

    const parsed = upsertCollegeContactSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrorsToState(parsed.error));
      setFormError("Please fix the highlighted fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const saved = await upsertCollegeContact(tenantId, parsed.data);
      toastSuccess(initial ? "Contact updated" : "Contact created");
      onSaved(saved);
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        setFormError,
        fallback: "Could not save contact",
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
          label="Address line 1"
          required
          value={form.addressLine1}
          onChange={(e) => updateField("addressLine1", e.target.value)}
          error={fieldErrors.addressLine1}
        />

        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="Address line 2"
          value={form.addressLine2}
          onChange={(e) => updateField("addressLine2", e.target.value)}
          error={fieldErrors.addressLine2}
        />

        <CollegeFormInput
          label="City"
          required
          value={form.city}
          onChange={(e) => updateField("city", e.target.value)}
          maxLength={100}
          error={fieldErrors.city}
        />

        <CollegeFormInput
          label="District"
          value={form.district}
          onChange={(e) => updateField("district", e.target.value)}
          maxLength={100}
          error={fieldErrors.district}
        />

        <CollegeFormInput
          label="State"
          required
          value={form.state}
          onChange={(e) => updateField("state", e.target.value)}
          maxLength={100}
          error={fieldErrors.state}
        />

        <CollegeFormInput
          label="Country"
          required
          value={form.country}
          onChange={(e) => updateField("country", e.target.value)}
          maxLength={100}
          error={fieldErrors.country}
        />

        <CollegeFormInput
          label="PIN code"
          required
          value={form.pinCode}
          onChange={(e) => updateField("pinCode", e.target.value)}
          maxLength={10}
          error={fieldErrors.pinCode}
        />

        <CollegeFormInput
          label="Phone"
          required
          value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          maxLength={50}
          error={fieldErrors.phone}
        />

        <CollegeFormInput
          label="Alternate phone"
          value={form.alternatePhone}
          onChange={(e) => updateField("alternatePhone", e.target.value)}
          maxLength={50}
          error={fieldErrors.alternatePhone}
        />

        <CollegeFormInput
          label="Email"
          required
          type="email"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          error={fieldErrors.email}
        />

        <CollegeFormInput
          label="Admission email"
          type="email"
          value={form.admissionEmail}
          onChange={(e) => updateField("admissionEmail", e.target.value)}
          error={fieldErrors.admissionEmail}
        />

        <CollegeFormInput
          className={COLLEGE_FORM_SPAN_FULL}
          label="Map URL"
          type="url"
          value={form.mapUrl}
          onChange={(e) => updateField("mapUrl", e.target.value)}
          error={fieldErrors.mapUrl}
        />

        <CollegeFormInput
          label="Latitude"
          value={form.latitude}
          onChange={(e) => updateField("latitude", e.target.value)}
          error={fieldErrors.latitude}
        />

        <CollegeFormInput
          label="Longitude"
          value={form.longitude}
          onChange={(e) => updateField("longitude", e.target.value)}
          error={fieldErrors.longitude}
        />
      </div>

      <div className={COLLEGE_FORM_ACTIONS}>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => setForm(toFormState(initial))}
          className="h-9 rounded-lg border border-slate-200 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-9 rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Saving…" : initial ? "Save contact" : "Create contact"}
        </button>
      </div>
    </form>
  );
}
