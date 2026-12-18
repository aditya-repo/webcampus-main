"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Clock, ImageIcon, Pencil, Plus, Trash2, Upload } from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { uploadCollegeMedia } from "@/lib/api/college-media";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import {
  patchHomepageSections,
  type CourseRecord,
  type CoursesRecord,
} from "@/lib/api/homepage-sections";
import { cn } from "@/lib/cn";
import { collegeAdminMediaPreviewUrl } from "@/lib/media/tenant-media-space";
import { toastSuccess } from "@/lib/toast";
import { coursesSchema, type CoursesInput } from "@/shared/validation/homepage-sections.validation";

import { AdminEditDialog } from "./admin-edit-dialog";
import { AdminSectionCard } from "./admin-section-card";

export const DEFAULT_COURSES: CoursesRecord = {
  enabled: false,
  eyebrow: "Academic Programmes",
  sectionTitle: "Courses Offered",
  subtitle: "Undergraduate programmes designed for a strong future.",
  items: [],
};

type Editing = { mode: "create" } | { mode: "edit"; id: string } | null;

const inputClass =
  "mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400";

function newCourse(): CourseRecord {
  return {
    id: `course-${Date.now().toString(36)}`,
    title: "",
    duration: "",
    href: "",
    imageMediaId: null,
    imageUrl: null,
  };
}

/** What is saved: the API works out image URLs itself. */
function toInput(data: CoursesRecord): CoursesInput {
  return {
    ...data,
    items: data.items.map((item) => ({
      id: item.id,
      title: item.title,
      duration: item.duration,
      href: item.href,
      imageMediaId: item.imageMediaId,
    })),
  };
}

function coursePreview(item: CourseRecord) {
  return collegeAdminMediaPreviewUrl({ mediaId: item.imageMediaId, url: item.imageUrl });
}

export function CoursesView({ tenantId, initial }: { tenantId: string; initial: CoursesRecord }) {
  const { confirm } = useAppDialog();
  const [data, setData] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [editingSection, setEditingSection] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);

  async function save(next: CoursesRecord, message: string) {
    const parsed = coursesSchema.safeParse(toInput(next));
    if (!parsed.success) {
      handleGlobalApiError(
        new Error(parsed.error.issues[0]?.message ?? "Check the course fields"),
        "Check the course fields",
      );
      return false;
    }
    setSaving(true);
    try {
      const saved = await patchHomepageSections({ courses: parsed.data });
      setData(saved.courses ?? next);
      toastSuccess(message);
      return true;
    } catch (error) {
      handleGlobalApiError(error, "Could not save courses");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function move(index: number, by: -1 | 1) {
    const target = index + by;
    if (target < 0 || target >= data.items.length) return;
    const items = [...data.items];
    [items[index], items[target]] = [items[target], items[index]];
    void save({ ...data, items }, "Order saved");
  }

  async function remove(item: CourseRecord) {
    const ok = await confirm({
      title: "Remove course",
      message: `Remove "${item.title}" from the homepage courses?`,
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    void save({ ...data, items: data.items.filter((entry) => entry.id !== item.id) }, "Course removed");
  }

  const editingItem =
    editing?.mode === "edit" ? data.items.find((item) => item.id === editing.id) : undefined;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">Courses</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          An optional homepage section that shows your courses as a swipeable row of cards.
        </p>
      </div>

      <AdminSectionCard
        title="Courses Offered section"
        description="Turn it on to show it on the homepage, below the notices."
        headerAside={
          <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-700">
            Show on homepage
            <button
              type="button"
              role="switch"
              aria-checked={data.enabled}
              disabled={saving}
              onClick={() =>
                void save(
                  { ...data, enabled: !data.enabled },
                  data.enabled ? "Section hidden" : "Section shown on the homepage",
                )
              }
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors disabled:opacity-60",
                data.enabled ? "bg-blue-600" : "bg-slate-300",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                  data.enabled && "translate-x-4",
                )}
              />
            </button>
          </label>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {data.eyebrow ? (
              <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                {data.eyebrow}
              </p>
            ) : null}
            <p className="mt-0.5 text-[16px] font-semibold text-slate-900">{data.sectionTitle}</p>
            {data.subtitle ? <p className="mt-0.5 text-[12.5px] text-slate-500">{data.subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => setEditingSection(true)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit headings
          </button>
        </div>
        {data.enabled && data.items.length === 0 ? (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
            The section is on but stays hidden until you add a course.
          </p>
        ) : null}
      </AdminSectionCard>

      <AdminSectionCard
        title={`Courses (${data.items.length})`}
        description="Shown in this order. Up to 24 courses."
        headerAside={
          <button
            type="button"
            disabled={saving || data.items.length >= 24}
            onClick={() => setEditing({ mode: "create" })}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Add course
          </button>
        }
      >
        {data.items.length === 0 ? (
          <p className="py-6 text-center text-[12.5px] text-slate-500">No courses yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((item, index) => {
              const src = coursePreview(item);
              return (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-slate-300" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-900">{item.title}</p>
                    {item.duration ? (
                      <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-slate-500">
                        <Clock className="h-3 w-3" /> {item.duration}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton label="Move up" disabled={saving || index === 0} onClick={() => move(index, -1)}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      label="Move down"
                      disabled={saving || index === data.items.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton label="Edit" disabled={saving} onClick={() => setEditing({ mode: "edit", id: item.id })}>
                      <Pencil className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton label="Remove" disabled={saving} onClick={() => void remove(item)} danger>
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </AdminSectionCard>

      <AdminEditDialog
        open={editingSection}
        title="Edit section headings"
        onClose={() => setEditingSection(false)}
      >
        <SectionForm
          key={editingSection ? "open" : "closed"}
          initial={data}
          saving={saving}
          onCancel={() => setEditingSection(false)}
          onSave={async (headings) => {
            if (await save({ ...data, ...headings }, "Headings saved")) setEditingSection(false);
          }}
        />
      </AdminEditDialog>

      <AdminEditDialog
        open={editing !== null}
        title={editing?.mode === "edit" ? "Edit course" : "Add course"}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <CourseForm
            key={editing.mode === "edit" ? editing.id : "create"}
            tenantId={tenantId}
            initial={editingItem ?? newCourse()}
            saving={saving}
            onCancel={() => setEditing(null)}
            onSave={async (course) => {
              const exists = data.items.some((item) => item.id === course.id);
              const items = exists
                ? data.items.map((item) => (item.id === course.id ? course : item))
                : [...data.items, course];
              if (await save({ ...data, items }, exists ? "Course updated" : "Course added")) {
                setEditing(null);
              }
            }}
          />
        ) : null}
      </AdminEditDialog>
    </div>
  );
}

function IconButton({
  label,
  disabled,
  danger,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-transparent",
        danger && "hover:bg-red-50 hover:text-red-600",
      )}
    >
      {children}
    </button>
  );
}

function FormButtons({ saving, onCancel, label }: { saving: boolean; onCancel: () => void; label: string }) {
  return (
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="h-9 rounded-lg border border-slate-200 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="h-9 rounded-lg bg-sidebar px-4 text-[13px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {saving ? "Saving…" : label}
      </button>
    </div>
  );
}

function SectionForm({
  initial,
  saving,
  onCancel,
  onSave,
}: {
  initial: CoursesRecord;
  saving: boolean;
  onCancel: () => void;
  onSave: (headings: Pick<CoursesRecord, "eyebrow" | "sectionTitle" | "subtitle">) => void;
}) {
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [sectionTitle, setSectionTitle] = useState(initial.sectionTitle);
  const [subtitle, setSubtitle] = useState(initial.subtitle);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ eyebrow, sectionTitle, subtitle });
      }}
    >
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">Small heading</span>
        <input value={eyebrow} maxLength={60} onChange={(e) => setEyebrow(e.target.value)} className={inputClass} placeholder="Academic Programmes" />
      </label>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">
          Title <span className="text-red-500">*</span>
        </span>
        <input value={sectionTitle} required maxLength={80} onChange={(e) => setSectionTitle(e.target.value)} className={inputClass} />
      </label>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">Subtitle</span>
        <input value={subtitle} maxLength={200} onChange={(e) => setSubtitle(e.target.value)} className={inputClass} />
      </label>
      <FormButtons saving={saving} onCancel={onCancel} label="Save headings" />
    </form>
  );
}

function CourseForm({
  tenantId,
  initial,
  saving,
  onCancel,
  onSave,
}: {
  tenantId: string;
  initial: CourseRecord;
  saving: boolean;
  onCancel: () => void;
  onSave: (course: CourseRecord) => void;
}) {
  const [course, setCourse] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const src = coursePreview(course);

  async function onFile(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadCollegeMedia(tenantId, "image", file);
      setCourse((prev) => ({ ...prev, imageMediaId: media.id, imageUrl: media.url || media.readUrl || null }));
    } catch (error) {
      handleGlobalApiError(error, "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ ...course, title: course.title.trim(), duration: course.duration.trim(), href: course.href.trim() });
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div>
        <span className="text-[12px] font-medium text-slate-700">Card image</span>
        <div className="mt-1 flex items-center gap-3">
          <div className="flex aspect-[4/3] w-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-200 bg-slate-50">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="h-7 w-7 text-slate-300" strokeWidth={1.25} />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={uploading || saving}
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading…" : src ? "Replace image" : "Upload image"}
            </button>
            {src ? (
              <button
                type="button"
                onClick={() => setCourse((prev) => ({ ...prev, imageMediaId: null, imageUrl: null }))}
                className="text-left text-[12px] font-medium text-slate-500 hover:text-red-600"
              >
                Remove image
              </button>
            ) : null}
            <p className="text-[11px] text-slate-400">Landscape (4:3) JPG, PNG or WebP.</p>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => void onFile(event.target.files)}
        />
      </div>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">
          Course name <span className="text-red-500">*</span>
        </span>
        <input
          value={course.title}
          required
          maxLength={120}
          placeholder="Bachelor of Arts - Humanities"
          onChange={(e) => setCourse((prev) => ({ ...prev, title: e.target.value }))}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">Duration</span>
        <input
          value={course.duration}
          maxLength={80}
          placeholder="4 Years (8 Semesters)"
          onChange={(e) => setCourse((prev) => ({ ...prev, duration: e.target.value }))}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">Link (optional)</span>
        <input
          value={course.href}
          maxLength={500}
          placeholder="/academics/ba-humanities"
          onChange={(e) => setCourse((prev) => ({ ...prev, href: e.target.value }))}
          className={inputClass}
        />
        <span className="mt-1 block text-[11px] text-slate-400">
          A page on your site (starting with /) or a full https:// address.
        </span>
      </label>
      <FormButtons saving={saving || uploading} onCancel={onCancel} label="Save course" />
    </form>
  );
}
