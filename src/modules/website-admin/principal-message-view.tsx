"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ImageIcon, UserRound } from "lucide-react";

import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { patchHomepageSections } from "@/lib/api/homepage-sections";
import { toastSuccess } from "@/lib/toast";
import {
  principalMessageSchema,
  type PrincipalMessageInput,
} from "@/shared/validation/homepage-sections.validation";

import { AdminSectionCard } from "./admin-section-card";

export const DEFAULT_PRINCIPAL_MESSAGE: PrincipalMessageInput = {
  sectionTitle: "Principal's Message",
  name: "",
  designation: "Principal",
  message: "",
  readMoreHref: "",
};

const inputClass =
  "mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400";

export function PrincipalMessageView({
  initial,
  photoUrl,
}: {
  initial: PrincipalMessageInput;
  photoUrl: string | null;
}) {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  function set<K extends keyof PrincipalMessageInput>(key: K, value: PrincipalMessageInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = principalMessageSchema.safeParse(form);
    if (!parsed.success) {
      handleGlobalApiError(
        new Error(parsed.error.issues[0]?.message ?? "Check the fields"),
        "Check the fields",
      );
      return;
    }
    setSaving(true);
    try {
      const result = await patchHomepageSections({ principalMessage: parsed.data });
      const next = result.principalMessage ?? parsed.data;
      setForm(next);
      setSaved(next);
      toastSuccess("Principal's message saved");
    } catch (error) {
      handleGlobalApiError(error, "Could not save the principal's message");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">Principal&apos;s Message</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          Shown on the homepage beside Important Links when the &ldquo;Carousel + notices&rdquo; layout is
          selected. Until you write one, a short default welcome is shown.
        </p>
      </div>

      <AdminSectionCard title="Photo" description="The principal's photo is managed with the other site images.">
        <div className="flex items-center gap-4">
          <div className="flex aspect-[4/5] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" className="h-full w-full object-cover object-top" />
            ) : (
              <UserRound className="h-8 w-8 text-slate-300" strokeWidth={1.25} />
            )}
          </div>
          <Link
            href="/admin/media"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <ImageIcon className="h-4 w-4" />
            {photoUrl ? "Change in Media Uploads" : "Upload in Media Uploads"}
          </Link>
        </div>
      </AdminSectionCard>

      <AdminSectionCard title="Message">
        <form className="space-y-4" onSubmit={submit}>
          <label className="block">
            <span className="text-[12px] font-medium text-slate-700">
              Card title <span className="text-red-500">*</span>
            </span>
            <input
              value={form.sectionTitle}
              required
              maxLength={80}
              onChange={(e) => set("sectionTitle", e.target.value)}
              className={inputClass}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Name</span>
              <input
                value={form.name}
                maxLength={120}
                placeholder="Dr. Sushila Kumari"
                onChange={(e) => set("name", e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Designation</span>
              <input
                value={form.designation}
                maxLength={120}
                placeholder="Principal"
                onChange={(e) => set("designation", e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[12px] font-medium text-slate-700">Message</span>
            <textarea
              value={form.message}
              maxLength={4000}
              rows={8}
              placeholder="Welcome to our college…"
              onChange={(e) => set("message", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] leading-relaxed text-slate-800 outline-none focus:border-slate-400"
            />
            <span className="mt-1 block text-right text-[11px] text-slate-400">
              {form.message.length}/4000 · the homepage shows the opening lines
            </span>
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-slate-700">&ldquo;Read more&rdquo; link</span>
            <input
              value={form.readMoreHref}
              maxLength={500}
              placeholder="/about/principals-message"
              onChange={(e) => set("readMoreHref", e.target.value)}
              className={inputClass}
            />
            <span className="mt-1 block text-[11px] text-slate-400">
              Optional. A page with the full message.
            </span>
          </label>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={() => setForm(saved)}
              className="h-9 rounded-lg border border-slate-200 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={!dirty || saving}
              className="h-9 rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save message"}
            </button>
          </div>
        </form>
      </AdminSectionCard>
    </div>
  );
}
