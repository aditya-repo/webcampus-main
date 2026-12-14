"use client";

import { useState } from "react";

import {
  patchCollegeBranding,
  upsertCollegeBranding,
  type CollegeBrandingRecord,
} from "@/lib/api/college-branding";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";

import { AdminSectionCard } from "./admin-section-card";

const DEFAULT_NOTICE =
  "Admissions 2026: Application portal is now open. | Last date: 31 March 2026 |";

type AnnouncementBarSectionProps = {
  tenantId: string;
  initial: CollegeBrandingRecord | null;
};

function readNotice(initial: CollegeBrandingRecord | null) {
  return {
    enabled: initial?.noticeEnabled ?? true,
    background: initial?.noticeBackgroundColor ?? "#0B3D91",
    text: initial?.noticeTextColor ?? "#FFFFFF",
    message: initial?.noticeMessage ?? DEFAULT_NOTICE,
    speed: initial?.noticeSpeed ?? "normal",
  };
}

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-slate-700">{label}</span>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 font-mono text-[12px] uppercase outline-none focus:border-slate-300"
        />
      </div>
    </label>
  );
}

export function AnnouncementBarSection({ tenantId, initial }: AnnouncementBarSectionProps) {
  const [state, setState] = useState(() => readNotice(initial));
  const [saving, setSaving] = useState(false);

  // Fresh branding from the server replaces the form.
  const [shownInitial, setShownInitial] = useState(initial);
  if (shownInitial !== initial) {
    setShownInitial(initial);
    setState(readNotice(initial));
  }

  async function save() {
    setSaving(true);
    try {
      const noticePayload = {
        noticeEnabled: state.enabled,
        noticeBackgroundColor: state.background,
        noticeTextColor: state.text,
        noticeMessage: state.message,
        noticeSpeed: state.speed,
      };

      if (initial) {
        await patchCollegeBranding(tenantId, noticePayload);
      } else {
        await upsertCollegeBranding(tenantId, {
          templateId: "classic",
          headerLayout: "standard",
          footerLayout: "extended",
          primaryColor: "#0B3D91",
          secondaryColor: "#1E2938",
          accentColor: "#D4AF37",
          backgroundColor: "#F8FAFC",
          textColor: "#0F172A",
          headingFont: "Source Serif 4",
          bodyFont: "Inter",
          ...noticePayload,
        });
      }
      toastSuccess("Announcement bar saved");
    } catch (error) {
      handleGlobalApiError(error, "Could not save announcement bar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminSectionCard
      title="Announcement bar"
      description="Scrolling message at the top of the public website."
      headerAside={
        <label className="inline-flex items-center gap-2 text-[12px] font-medium text-slate-600">
          <span>Enabled</span>
          <button
            type="button"
            role="switch"
            aria-checked={state.enabled}
            onClick={() => setState((current) => ({ ...current, enabled: !current.enabled }))}
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              state.enabled ? "bg-emerald-500" : "bg-slate-300",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                state.enabled && "translate-x-4",
              )}
            />
          </button>
        </label>
      }
    >
      <div
        className="mb-4 overflow-hidden rounded-lg px-3 py-2 text-[12px] font-medium"
        style={{ background: state.background, color: state.text }}
      >
        <p className="truncate">{state.message || "Preview text will appear here"}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <ColorInput
          label="Background color"
          value={state.background}
          onChange={(background) => setState((current) => ({ ...current, background }))}
        />
        <ColorInput
          label="Text color"
          value={state.text}
          onChange={(text) => setState((current) => ({ ...current, text }))}
        />
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="text-[12px] font-medium text-slate-700">Speed</span>
          <select
            value={state.speed}
            onChange={(event) => setState((current) => ({ ...current, speed: event.target.value }))}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-slate-300"
          >
            <option value="slow">Slow</option>
            <option value="normal">Normal</option>
            <option value="fast">Fast</option>
          </select>
        </label>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
        <label className="block min-w-0">
          <span className="text-[12px] font-medium text-slate-700">Scrolling text</span>
          <input
            type="text"
            value={state.message}
            onChange={(event) => setState((current) => ({ ...current, message: event.target.value }))}
            className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-slate-300"
          />
        </label>
        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-60 lg:mb-0"
        >
          {saving ? "Saving…" : "Save announcement bar"}
        </button>
      </div>
    </AdminSectionCard>
  );
}
