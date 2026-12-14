"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import { TenantMediaLibraryDialog } from "@/components/media/tenant-media-library-dialog";
import {
  createFacultyMember,
  updateFacultyMember,
  type FacultyMemberPayload,
  type FacultyMemberRecord,
  type FacultySummary,
} from "@/lib/api/college-faculty";
import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";
import {
  createFacultyMemberSchema,
  FACULTY_DEPARTMENT_SUGGESTIONS,
  FACULTY_DESIGNATION_SUGGESTIONS,
  STAFF_TYPES,
} from "@/shared/validation/college-faculty.validation";

import { AdminEditDialog } from "../admin-edit-dialog";
import { FacultyAvatar } from "./faculty-avatar";

type FacultyMemberDialogProps = {
  tenantId: string;
  /** null adds a new member. */
  member: FacultyMemberRecord | null;
  summary: FacultySummary;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

type FormState = Omit<FacultyMemberPayload, "qualification" | "joiningDate" | "retirementDate"> & {
  qualification: string;
  joiningDate: string;
  retirementDate: string;
  photoUrl: string | null;
};

function initialState(member: FacultyMemberRecord | null): FormState {
  return {
    fullName: member?.fullName ?? "",
    staffType: member?.staffType ?? "teaching",
    photoMediaId: member?.photoMediaId ?? null,
    photoUrl: member?.photoUrl ?? null,
    subject: member?.subject ?? "",
    department: member?.department ?? "",
    designation: member?.designation ?? "",
    qualification: member?.qualification ?? "",
    joiningDate: member?.joiningDate ?? "",
    retirementDate: member?.retirementDate ?? "",
    isPublished: member?.isPublished ?? true,
  };
}

function merged(...lists: ReadonlyArray<readonly string[]>) {
  return [...new Set(lists.flat())].sort((a, b) => a.localeCompare(b));
}

export function FacultyMemberDialog({ tenantId, member, summary, onClose, onSaved }: FacultyMemberDialogProps) {
  const [form, setForm] = useState<FormState>(() => initialState(member));
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});
  const [saving, setSaving] = useState(false);
  const [pickingPhoto, setPickingPhoto] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createFacultyMemberSchema.safeParse({
      fullName: form.fullName,
      staffType: form.staffType,
      photoMediaId: form.photoMediaId,
      subject: form.subject,
      department: form.department,
      designation: form.designation,
      qualification: form.qualification,
      joiningDate: form.joiningDate,
      retirementDate: form.retirementDate,
      isPublished: form.isPublished,
    });
    if (!parsed.success) {
      const next: FieldErrorsState = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    const payload: FacultyMemberPayload = {
      fullName: parsed.data.fullName,
      staffType: parsed.data.staffType ?? "teaching",
      photoMediaId: parsed.data.photoMediaId ?? null,
      subject: parsed.data.subject ?? "",
      department: parsed.data.department,
      designation: parsed.data.designation,
      qualification: parsed.data.qualification ?? null,
      joiningDate: parsed.data.joiningDate ?? null,
      retirementDate: parsed.data.retirementDate ?? null,
      isPublished: parsed.data.isPublished ?? true,
    };

    setSaving(true);
    try {
      if (member) {
        await updateFacultyMember(member.id, payload);
        toastSuccess("Staff member updated");
      } else {
        await createFacultyMember(payload);
        toastSuccess("Staff member added");
      }
      await onSaved();
      onClose();
    } catch (error) {
      handleFormApiError(error, { setFieldErrors, fallback: "Could not save the staff member" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AdminEditDialog
        open
        wide
        title={member ? "Edit staff member" : "Add staff member"}
        description="Shown on the Teaching Staff or Non-Teaching Staff page of your college website."
        onClose={() => {
          if (!pickingPhoto && !saving) onClose();
        }}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="flex items-center gap-4">
            <FacultyAvatar name={form.fullName || "?"} photoUrl={form.photoUrl} size="lg" />
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-slate-700">Photo</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPickingPhoto(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
                  {form.photoMediaId ? "Change photo" : "Choose photo"}
                </button>
                {form.photoMediaId ? (
                  <button
                    type="button"
                    onClick={() => {
                      set("photoMediaId", null);
                      set("photoUrl", null);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    Remove
                  </button>
                ) : null}
              </div>
              {fieldErrors.photoMediaId ? (
                <p className="text-[11px] text-red-600">{fieldErrors.photoMediaId}</p>
              ) : (
                <p className="text-[11px] text-slate-400">A square photo looks best. JPG, PNG, or WebP.</p>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="text-[12px] font-medium text-slate-700">Staff type</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {STAFF_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[12.5px] font-medium",
                    form.staffType === type.value
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <input
                    type="radio"
                    name="staffType"
                    value={type.value}
                    checked={form.staffType === type.value}
                    onChange={() => {
                      set("staffType", type.value);
                      set("subject", form.subject);
                    }}
                    className="sr-only"
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Full name" required error={fieldErrors.fullName} className="sm:col-span-2">
              <input
                value={form.fullName}
                onChange={(event) => set("fullName", event.target.value)}
                maxLength={120}
                className={inputClass(fieldErrors.fullName)}
              />
            </Field>
            <Field label="Subject" required={form.staffType === "teaching"} error={fieldErrors.subject}>
              <input
                value={form.subject}
                onChange={(event) => set("subject", event.target.value)}
                list="faculty-subjects"
                maxLength={80}
                placeholder={form.staffType === "teaching" ? "e.g. Physics" : "Optional"}
                className={inputClass(fieldErrors.subject)}
              />
            </Field>
            <Field label="Department" required error={fieldErrors.department}>
              <input
                value={form.department}
                onChange={(event) => set("department", event.target.value)}
                list="faculty-departments"
                maxLength={80}
                placeholder="e.g. Science"
                className={inputClass(fieldErrors.department)}
              />
            </Field>
            <Field label="Designation" required error={fieldErrors.designation}>
              <input
                value={form.designation}
                onChange={(event) => set("designation", event.target.value)}
                list="faculty-designations"
                maxLength={80}
                placeholder="e.g. Assistant Professor"
                className={inputClass(fieldErrors.designation)}
              />
            </Field>
            <Field label="Qualification" error={fieldErrors.qualification}>
              <input
                value={form.qualification}
                onChange={(event) => set("qualification", event.target.value)}
                maxLength={120}
                placeholder="e.g. M.Sc., Ph.D."
                className={inputClass(fieldErrors.qualification)}
              />
            </Field>
            <Field label="Joining date" error={fieldErrors.joiningDate}>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(event) => set("joiningDate", event.target.value)}
                className={inputClass(fieldErrors.joiningDate)}
              />
            </Field>
            <Field label="Retirement date" error={fieldErrors.retirementDate}>
              <input
                type="date"
                value={form.retirementDate}
                min={form.joiningDate || undefined}
                onChange={(event) => set("retirementDate", event.target.value)}
                className={inputClass(fieldErrors.retirementDate)}
              />
            </Field>
          </div>

          <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(event) => set("isPublished", event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300"
            />
            <span>
              <span className="block text-[12.5px] font-medium text-slate-800">Show on website</span>
              <span className="block text-[11.5px] text-slate-500">
                Turn off to keep this record in the dashboard only.
              </span>
            </span>
          </label>

          <datalist id="faculty-subjects">
            {summary.subjects.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          <datalist id="faculty-departments">
            {merged(FACULTY_DEPARTMENT_SUGGESTIONS, summary.departments).map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          <datalist id="faculty-designations">
            {merged(FACULTY_DESIGNATION_SUGGESTIONS, summary.designations).map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-9 rounded-lg border border-slate-200 px-4 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-lg bg-sidebar px-4 text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving…" : member ? "Save changes" : "Add staff member"}
            </button>
          </div>
        </form>
      </AdminEditDialog>

      {pickingPhoto ? (
        <TenantMediaLibraryDialog
          tenantId={tenantId}
          kind="image"
          title="Choose a faculty photo"
          onClose={() => setPickingPhoto(false)}
          onSelect={(file) => {
            set("photoMediaId", file.id);
            set("photoUrl", file.url);
          }}
        />
      ) : null}
    </>
  );
}

function inputClass(error?: string) {
  return cn(
    "mt-1.5 h-9 w-full rounded-lg border px-2.5 text-[12.5px] text-slate-900 outline-none focus:border-slate-400",
    error ? "border-red-300" : "border-slate-200",
  );
}

function Field({
  label,
  required,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-[12px] font-medium text-slate-700">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </span>
      {children}
      {error ? <p className="mt-1 text-[11px] text-red-600">{error}</p> : null}
    </label>
  );
}
