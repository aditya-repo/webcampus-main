"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Send } from "lucide-react";

import { cn } from "@/lib/cn";
import {
  createContactMessageSchema,
  type ContactFormType,
} from "@/shared/validation/college-contact-message.validation";

type Field = "name" | "studentId" | "email" | "mobile" | "subject" | "message";
type FieldErrors = Partial<Record<Field, string>>;

/** Heading and thank-you text for each form. */
const FORM_COPY: Record<ContactFormType, { title: string; intro: string; sent: string }> = {
  contact: {
    title: "Send us a message",
    intro: "Questions about admissions, courses or the campus? Write to us.",
    sent: "Thank you, your message has been sent.",
  },
  complaints: {
    title: "Register a complaint",
    intro: "Tell us what went wrong and the college office will look into it.",
    sent: "Thank you, your complaint has been registered.",
  },
  grievance: {
    title: "Submit a grievance",
    intro: "Students, parents and staff can raise a grievance with the redressal cell.",
    sent: "Thank you, your grievance has been submitted.",
  },
  rti: {
    title: "RTI request",
    intro: "Request information under the Right to Information Act, 2005.",
    sent: "Thank you, your RTI request has been received.",
  },
  "anti-ragging": {
    title: "Report ragging",
    intro: "Report any incident of ragging. Your report is seen only by the college's Student Affairs staff.",
    sent: "Thank you, your report has been received. The anti-ragging committee will act on it.",
  },
};

const EMPTY = { name: "", studentId: "", email: "", mobile: "", subject: "", message: "", website: "" };

function firstErrors(fieldErrors: Record<string, string[] | undefined> | undefined): FieldErrors {
  const result: FieldErrors = {};
  for (const [key, messages] of Object.entries(fieldErrors ?? {})) {
    if (messages?.[0]) result[key as Field] = messages[0];
  }
  return result;
}

/**
 * A public form (Contact us, Complaints, Grievance, RTI, Anti Ragging). All use
 * the same fields; messages appear in the college admin under Contact Form.
 */
export function ContactFormV1({ formType = "contact" }: { formType?: ContactFormType }) {
  const copy = FORM_COPY[formType];
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function update(field: keyof typeof EMPTY, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = createContactMessageSchema.safeParse({ ...values, formType });
    if (!parsed.success) {
      setErrors(firstErrors(parsed.error.flatten().fieldErrors));
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website: values.website }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; errors?: { fieldErrors?: Record<string, string[]> } }
        | null;
      if (!response.ok) {
        setErrors(firstErrors(payload?.errors?.fieldErrors));
        setFormError(payload?.error ?? "Your message could not be sent. Please try again.");
        return;
      }
      setValues(EMPTY);
      setErrors({});
      setSent(true);
    } catch {
      setFormError("Your message could not be sent. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" strokeWidth={1.75} />
        <h3 className="mt-3 text-lg font-semibold text-slate-900">{copy.sent}</h3>
        <p className="mt-1 text-sm text-slate-600">The college office will get back to you soon.</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 text-sm font-medium text-[var(--college-primary)] hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-2xl font-semibold tracking-tight text-[var(--college-primary)]">{copy.title}</h2>
      <p className="mt-1 text-sm text-slate-600">{copy.intro}</p>
      <p className="mt-1 text-sm text-slate-500">
        Fields marked <span className="text-red-600">*</span> are required.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField label="Name" required error={errors.name}>
          <input
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            maxLength={120}
            className={inputClass(errors.name)}
          />
        </TextField>
        <TextField label="College Student ID" hint="Optional" error={errors.studentId}>
          <input
            name="studentId"
            value={values.studentId}
            onChange={(event) => update("studentId", event.target.value)}
            maxLength={40}
            className={inputClass(errors.studentId)}
          />
        </TextField>
        <TextField label="Email ID" required error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            maxLength={160}
            className={inputClass(errors.email)}
          />
        </TextField>
        <TextField label="Mobile" required error={errors.mobile}>
          <input
            name="mobile"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.mobile}
            onChange={(event) => update("mobile", event.target.value)}
            maxLength={20}
            className={inputClass(errors.mobile)}
          />
        </TextField>
        <div className="sm:col-span-2">
          <TextField label="Subject" required error={errors.subject}>
            <input
              name="subject"
              value={values.subject}
              onChange={(event) => update("subject", event.target.value)}
              maxLength={160}
              className={inputClass(errors.subject)}
            />
          </TextField>
        </div>
        <div className="sm:col-span-2">
          <TextField label="Message" required error={errors.message}>
            <textarea
              name="message"
              rows={6}
              value={values.message}
              onChange={(event) => update("message", event.target.value)}
              maxLength={5000}
              className={cn(inputClass(errors.message), "h-auto resize-y py-2.5")}
            />
          </TextField>
        </div>
      </div>

      {/* Hidden from people; bots that fill it are ignored. */}
      <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </label>
      </div>

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className="cw-btn mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--college-primary)] px-6 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        <Send className="h-4 w-4" strokeWidth={2} />
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function inputClass(error?: string) {
  return cn(
    "h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none focus:ring-2",
    error
      ? "border-red-400 focus:ring-red-100"
      : "border-slate-300 focus:border-[var(--college-primary)] focus:ring-slate-100",
  );
}

function TextField({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-1 text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-red-600">*</span> : null}
        {hint ? <span className="text-xs font-normal text-slate-400">({hint})</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
