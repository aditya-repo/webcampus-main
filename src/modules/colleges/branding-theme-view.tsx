"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Pencil } from "lucide-react";

import { upsertCollegeBranding, type CollegeBrandingRecord } from "@/lib/api/college-branding";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import { toastSuccess } from "@/lib/toast";
import { upsertCollegeBrandingSchema } from "@/shared/validation/college-branding.validation";

import {
  FOOTER_LAYOUTS,
  HEADER_LAYOUTS,
  HERO_LAYOUTS,
  LAYOUT_THEMES,
  pickAvailable,
} from "./layout-catalog";
import type { CollegeDetail } from "./types";

const DEFAULT_COLORS = {
  primary: "#0B3D91",
  secondary: "#1E2938",
  accent: "#D4AF37",
  background: "#F8FAFC",
  text: "#0F172A",
};

const DEFAULT_NOTICE =
  "Admissions 2026: Application portal is now open. | Last date: 31 March 2026 |";

const HEADING_FONTS = ["Source Serif 4", "Merriweather", "Playfair Display"];
const BODY_FONTS = ["Inter", "Open Sans", "Roboto"];

type BrandingThemeViewProps = {
  college: CollegeDetail;
  initial: CollegeBrandingRecord | null;
};

function withCurrent(current: string, options: string[]) {
  return options.includes(current) ? options : [current, ...options];
}

function readBranding(initial: CollegeBrandingRecord | null) {
  return {
    templateId: pickAvailable(LAYOUT_THEMES, initial?.templateId, "classic"),
    headerLayout: pickAvailable(HEADER_LAYOUTS, initial?.headerLayout, "standard"),
    footerLayout: pickAvailable(FOOTER_LAYOUTS, initial?.footerLayout, "extended"),
    heroLayout: pickAvailable(HERO_LAYOUTS, initial?.heroLayout, "full-width"),
    colors: {
      primary: initial?.primaryColor ?? DEFAULT_COLORS.primary,
      secondary: initial?.secondaryColor ?? DEFAULT_COLORS.secondary,
      accent: initial?.accentColor ?? DEFAULT_COLORS.accent,
      background: initial?.backgroundColor ?? DEFAULT_COLORS.background,
      text: initial?.textColor ?? DEFAULT_COLORS.text,
    },
    headingFont: initial?.headingFont ?? "Source Serif 4",
    bodyFont: initial?.bodyFont ?? "Inter",
    noticeEnabled: initial?.noticeEnabled ?? true,
    noticeBg: initial?.noticeBackgroundColor ?? "#0B3D91",
    noticeText: initial?.noticeTextColor ?? "#FFFFFF",
    noticeMessage: initial?.noticeMessage ?? DEFAULT_NOTICE,
    noticeSpeed: initial?.noticeSpeed ?? "normal",
  };
}

type BrandingFormSnapshot = {
  templateId: string;
  headerLayout: string;
  footerLayout: string;
  heroLayout: string;
  colors: typeof DEFAULT_COLORS;
  headingFont: string;
  bodyFont: string;
};

function snapshotFromRead(source: ReturnType<typeof readBranding>): BrandingFormSnapshot {
  return {
    templateId: source.templateId,
    headerLayout: source.headerLayout,
    footerLayout: source.footerLayout,
    heroLayout: source.heroLayout,
    colors: { ...source.colors },
    headingFont: source.headingFont,
    bodyFont: source.bodyFont,
  };
}

function normalizeHexColor(value: string) {
  return value.trim().toLowerCase();
}

function brandingFormsEqual(a: BrandingFormSnapshot, b: BrandingFormSnapshot) {
  return (
    a.templateId === b.templateId &&
    a.headerLayout === b.headerLayout &&
    a.footerLayout === b.footerLayout &&
    a.heroLayout === b.heroLayout &&
    a.headingFont === b.headingFont &&
    a.bodyFont === b.bodyFont &&
    normalizeHexColor(a.colors.primary) === normalizeHexColor(b.colors.primary) &&
    normalizeHexColor(a.colors.secondary) === normalizeHexColor(b.colors.secondary) &&
    normalizeHexColor(a.colors.accent) === normalizeHexColor(b.colors.accent) &&
    normalizeHexColor(a.colors.background) === normalizeHexColor(b.colors.background) &&
    normalizeHexColor(a.colors.text) === normalizeHexColor(b.colors.text)
  );
}

export function BrandingThemeView({ college, initial }: BrandingThemeViewProps) {
  const starting = readBranding(initial);
  const [selectedTemplate, setSelectedTemplate] = useState(starting.templateId);
  const [selectedHeader, setSelectedHeader] = useState(starting.headerLayout);
  const [selectedFooter, setSelectedFooter] = useState(starting.footerLayout);
  const [selectedHero, setSelectedHero] = useState(starting.heroLayout);
  const [colors, setColors] = useState(starting.colors);
  const [headingFont, setHeadingFont] = useState(starting.headingFont);
  const [bodyFont, setBodyFont] = useState(starting.bodyFont);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(initial?.updatedAt ?? null);
  const [savedForm, setSavedForm] = useState<BrandingFormSnapshot>(() =>
    snapshotFromRead(starting),
  );

  const currentForm = useMemo<BrandingFormSnapshot>(
    () => ({
      templateId: selectedTemplate,
      headerLayout: selectedHeader,
      footerLayout: selectedFooter,
      heroLayout: selectedHero,
      colors: { ...colors },
      headingFont,
      bodyFont,
    }),
    [selectedTemplate, selectedHeader, selectedFooter, selectedHero, colors, headingFont, bodyFont],
  );

  const isDirty = useMemo(
    () => !brandingFormsEqual(currentForm, savedForm),
    [currentForm, savedForm],
  );

  useEffect(() => {
    const next = readBranding(initial);
    setSelectedTemplate(next.templateId);
    setSelectedHeader(next.headerLayout);
    setSelectedFooter(next.footerLayout);
    setSelectedHero(next.heroLayout);
    setColors(next.colors);
    setHeadingFont(next.headingFont);
    setBodyFont(next.bodyFont);
    setSavedAt(initial?.updatedAt ?? null);
    setSavedForm(snapshotFromRead(next));
  }, [initial]);

  function resetColors() {
    setColors(DEFAULT_COLORS);
  }

  async function saveBranding() {
    const noticeFields = readBranding(initial);
    const payload = {
      templateId: selectedTemplate,
      headerLayout: selectedHeader,
      footerLayout: selectedFooter,
      heroLayout: selectedHero,
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
      accentColor: colors.accent,
      backgroundColor: colors.background,
      textColor: colors.text,
      headingFont,
      bodyFont,
      noticeEnabled: noticeFields.noticeEnabled,
      noticeBackgroundColor: noticeFields.noticeBg,
      noticeTextColor: noticeFields.noticeText,
      noticeMessage: noticeFields.noticeMessage,
      noticeSpeed: noticeFields.noticeSpeed,
    };
    const parsed = upsertCollegeBrandingSchema.safeParse(payload);
    if (!parsed.success) {
      handleGlobalApiError(
        new Error(parsed.error.issues[0]?.message ?? "Check the branding fields"),
        "Check the branding fields",
      );
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertCollegeBranding(college.id, parsed.data);
      setSavedAt(saved.updatedAt);
      setSavedForm(currentForm);
      toastSuccess("Branding saved");
    } catch (error) {
      handleGlobalApiError(error, "Could not save branding");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div>
        <p className="text-[12px] text-slate-400">{college.name} / Branding &amp; Theme</p>
        <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">
          Branding &amp; Theme
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Customize colors, typography, templates, and layout for the public college website.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BrandingSection
          title="Color Scheme"
          description="Customize the color palette to match your institution's brand identity."
          actionLabel="Reset to Default"
          onAction={resetColors}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
            <ColorField
              label="Primary Color"
              value={colors.primary}
              onChange={(value) => setColors((prev) => ({ ...prev, primary: value }))}
            />
            <ColorField
              label="Secondary Color"
              value={colors.secondary}
              onChange={(value) => setColors((prev) => ({ ...prev, secondary: value }))}
            />
            <ColorField
              label="Accent Color"
              value={colors.accent}
              onChange={(value) => setColors((prev) => ({ ...prev, accent: value }))}
            />
            <ColorField
              label="Background"
              value={colors.background}
              onChange={(value) => setColors((prev) => ({ ...prev, background: value }))}
            />
            <ColorField
              label="Text Color"
              value={colors.text}
              onChange={(value) => setColors((prev) => ({ ...prev, text: value }))}
            />
          </div>
        </BrandingSection>

        <BrandingSection
          title="Typography"
          description="Set the font family for headings and body text."
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Heading Font</span>
              <select
                value={headingFont}
                onChange={(event) => setHeadingFont(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-slate-300"
              >
                {withCurrent(headingFont, HEADING_FONTS).map((font) => (
                  <option key={font}>{font}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-slate-700">Body Font</span>
              <select
                value={bodyFont}
                onChange={(event) => setBodyFont(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-slate-300"
              >
                {withCurrent(bodyFont, BODY_FONTS).map((font) => (
                  <option key={font}>{font}</option>
                ))}
              </select>
            </label>
          </div>
        </BrandingSection>
      </div>

      <BrandingSection
        title="Choose a Template"
        description="The look and feel of the college website: title style, card corners and shadows, and button shape. Colours and fonts below apply to every template."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {LAYOUT_THEMES.map((template) => (
            <SelectionCard
              key={template.id}
              title={template.title}
              description={template.description}
              selected={selectedTemplate === template.id}
              available={template.available}
              onSelect={() => setSelectedTemplate(template.id)}
              preview={<TemplatePreview variant={template.id} />}
            />
          ))}
        </div>
      </BrandingSection>

      <BrandingSection
        title="Header Layout"
        description="Desktops always show the menu across a bar. The mobile menu options make the menu slide in from the left or right on phones and tablets. Other header layouts stay muted."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {HEADER_LAYOUTS.map((layout) => (
            <SelectionCard
              key={layout.id}
              title={layout.title}
              description={layout.description}
              selected={selectedHeader === layout.id}
              available={layout.available}
              onSelect={() => setSelectedHeader(layout.id)}
              preview={<HeaderPreview variant={layout.id} />}
            />
          ))}
        </div>
      </BrandingSection>

      <BrandingSection
        title="Homepage Hero Layout"
        description="How the top of the homepage shows the image carousel and the latest notices."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {HERO_LAYOUTS.map((layout) => (
            <SelectionCard
              key={layout.id}
              title={layout.title}
              description={layout.description}
              selected={selectedHero === layout.id}
              available={layout.available}
              onSelect={() => setSelectedHero(layout.id)}
              preview={<HeroPreview variant={layout.id} />}
            />
          ))}
        </div>
      </BrandingSection>

      <BrandingSection
        title="Footer Layout"
        description="Extended is the footer built into the college website. Other footer layouts stay muted."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {FOOTER_LAYOUTS.map((layout) => (
            <SelectionCard
              key={layout.id}
              title={layout.title}
              description={layout.description}
              selected={selectedFooter === layout.id}
              available={layout.available}
              onSelect={() => setSelectedFooter(layout.id)}
              preview={<FooterPreview variant={layout.id} />}
            />
          ))}
        </div>
      </BrandingSection>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-slate-500">
          {savedAt
            ? `Saved for ${college.name}. The public site applies these colors, fonts, and layout choices on the one layout that is built today.`
            : "These defaults are not saved yet. Save to publish them for this college."}
          {isDirty ? (
            <span className="mt-1 block text-[12px] font-medium text-amber-700">
              You have unsaved branding changes.
            </span>
          ) : null}
        </p>
        {isDirty ? (
          <button
            type="button"
            onClick={saveBranding}
            disabled={saving}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-sidebar px-3.5 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save branding"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function BrandingSection({
  title,
  description,
  actionLabel,
  onAction,
  headerAside,
  children,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  headerAside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-[12.5px] text-slate-500">{description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {headerAside}
          {actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function SelectionCard({
  title,
  description,
  selected,
  available = true,
  onSelect,
  preview,
}: {
  title: string;
  description: string;
  selected: boolean;
  available?: boolean;
  onSelect: () => void;
  preview: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={!available}
      onClick={onSelect}
      aria-disabled={!available}
      className={cn(
        "relative w-full rounded-xl border p-2 text-left transition-colors",
        !available && "cursor-not-allowed bg-slate-50/80 opacity-60",
        available && selected && "border-blue-500 ring-1 ring-blue-500/30",
        available && !selected && "border-slate-200 hover:border-slate-300",
        !available && "border-slate-200",
      )}
    >
      {available && selected && (
        <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
      {!available && (
        <span className="absolute top-2 right-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          Soon
        </span>
      )}
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-slate-200 bg-slate-50",
          !available && "grayscale",
        )}
      >
        {preview}
      </div>
      <p className="mt-2 text-[13px] font-semibold text-slate-900">{title}</p>
      <p className="mt-0.5 text-[11.5px] text-slate-500">{description}</p>
    </button>
  );
}

function ColorField({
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
      <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-9 shrink-0 cursor-pointer rounded-md border border-slate-200"
        />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-[12.5px] font-medium uppercase text-slate-800 outline-none"
        />
        <Pencil className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
      </div>
    </label>
  );
}

/** A miniature of each look: section title, cards and a button. */
const TEMPLATE_PREVIEW: Record<
  string,
  { title: string; mark: string; card: string; button: string; eyebrow: string }
> = {
  classic: {
    title: "rounded-sm",
    mark: "border-b-2 border-amber-400",
    card: "rounded-md border border-slate-200 shadow-sm",
    button: "rounded",
    eyebrow: "bg-slate-300",
  },
  modern: {
    title: "rounded-full",
    mark: "after:mt-1 after:block after:h-1 after:w-5 after:rounded-full after:bg-gradient-to-r after:from-slate-600 after:to-amber-400",
    card: "rounded-xl shadow-md",
    button: "rounded-full",
    eyebrow: "rounded-full bg-slate-200",
  },
  minimal: {
    title: "rounded-none",
    mark: "",
    card: "rounded-none border border-slate-200",
    button: "rounded-none",
    eyebrow: "bg-slate-200",
  },
  research: {
    title: "rounded-none",
    mark: "border-b-[3px] border-double border-slate-400 pb-0.5",
    card: "rounded-sm border-t-2 border-slate-600 shadow-sm",
    button: "rounded-sm",
    eyebrow: "bg-slate-300",
  },
  vibrant: {
    title: "rounded-sm",
    mark: "bg-[linear-gradient(transparent_55%,#fcd34d_55%)]",
    card: "rounded-2xl border border-slate-200 shadow-[0_6px_14px_-8px_rgba(15,23,42,0.5)]",
    button: "rounded-full bg-gradient-to-r from-slate-600 to-amber-500",
    eyebrow: "rounded-full bg-slate-600",
  },
};

function TemplatePreview({ variant }: { variant: string }) {
  const look = TEMPLATE_PREVIEW[variant] ?? TEMPLATE_PREVIEW.classic;
  return (
    <div className="flex h-28 flex-col items-center gap-1.5 p-2">
      <div className={cn("h-1.5 w-8", look.eyebrow)} />
      <div className={cn("w-fit px-0.5", look.mark)}>
        <div className={cn("h-2 w-16 bg-slate-500", look.title)} />
      </div>
      <div className="mt-0.5 grid w-full flex-1 grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cn("flex flex-col overflow-hidden bg-white", look.card)}>
            <div className="h-1/2 bg-slate-200" />
          </div>
        ))}
      </div>
      <div className={cn("h-2.5 w-12 bg-slate-600", look.button)} />
    </div>
  );
}

function HeaderPreview({ variant }: { variant: string }) {
  if (variant === "sidebar-left" || variant === "sidebar-right") {
    // A phone with its menu drawer open on that side.
    const drawer = (
      <div className="flex w-6 flex-col gap-1 bg-slate-500 p-1">
        <div className="h-1 rounded-sm bg-white/80" />
        <div className="h-1 rounded-sm bg-white/80" />
        <div className="h-1 rounded-sm bg-white/80" />
      </div>
    );
    return (
      <div className="flex h-20 items-center justify-center p-2">
        <div className="flex h-full w-14 overflow-hidden rounded-md border-2 border-slate-300 bg-slate-100">
          {variant === "sidebar-left" ? drawer : null}
          <div className="flex-1 bg-slate-300/60" />
          {variant === "sidebar-right" ? drawer : null}
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-20 flex-col justify-center gap-2 p-3">
      <div
        className={cn(
          "flex items-center gap-2",
          variant === "centered" && "justify-center",
          variant === "split" && "justify-between",
        )}
      >
        <div className="h-2.5 w-8 rounded bg-slate-400" />
        {variant !== "minimal" && (
          <div className="flex gap-1">
            <div className="h-2 w-6 rounded bg-slate-200" />
            <div className="h-2 w-6 rounded bg-slate-200" />
            <div className="h-2 w-6 rounded bg-slate-200" />
          </div>
        )}
        {variant === "split" && <div className="h-2.5 w-6 rounded bg-slate-300" />}
      </div>
      <div className="h-8 rounded bg-slate-100" />
    </div>
  );
}

function HeroPreview({ variant }: { variant: string }) {
  const notices = (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white">
      <div className="h-3 bg-slate-500" />
      <div className="flex flex-1 flex-col justify-center gap-1 p-1.5">
        <div className="h-2 rounded-sm border border-slate-200" />
        <div className="h-2 rounded-sm border border-slate-200" />
        <div className="h-2 rounded-sm border border-slate-200" />
      </div>
      <div className="mx-auto mb-1 h-1.5 w-8 rounded-full border border-slate-300" />
    </div>
  );
  if (variant === "split-notices") {
    return (
      <div className="grid h-24 grid-cols-[2fr_1fr] gap-1.5 p-2">
        <div className="rounded-md bg-gradient-to-br from-slate-400 to-slate-600" />
        {notices}
      </div>
    );
  }
  return (
    <div className="flex h-24 flex-col gap-1.5 p-2">
      <div className="flex-1 rounded-md bg-gradient-to-br from-slate-400 to-slate-600" />
      <div className="grid h-5 grid-cols-3 gap-1">
        <div className="rounded-sm border border-slate-200 bg-white" />
        <div className="rounded-sm border border-slate-200 bg-white" />
        <div className="rounded-sm border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

function FooterPreview({ variant }: { variant: string }) {
  return (
    <div className="h-24 bg-slate-800 p-3">
      <div
        className={cn(
          "grid gap-2",
          variant === "simplified" && "grid-cols-1",
          variant === "standard" && "grid-cols-3",
          variant === "extended" && "grid-cols-4",
          variant === "minimal" && "grid-cols-2",
        )}
      >
        {Array.from({ length: variant === "extended" ? 4 : variant === "standard" ? 3 : 2 }).map(
          (_, index) => (
            <div key={index} className="space-y-1">
              <div className="h-1.5 w-8 rounded bg-slate-500" />
              <div className="h-1 w-full rounded bg-slate-600" />
              <div className="h-1 w-[85%] rounded bg-slate-600" />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
