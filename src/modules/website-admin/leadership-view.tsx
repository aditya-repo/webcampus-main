"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload, UserRound } from "lucide-react";

import { useAppDialog } from "@/components/dialog";
import { uploadCollegeMedia } from "@/lib/api/college-media";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import {
  patchHomepageSections,
  type LeaderRecord,
  type LeadershipRecord,
} from "@/lib/api/homepage-sections";
import { cn } from "@/lib/cn";
import { LEADER_BADGE_LABEL, leaderBadgeClass } from "@/lib/leader-badge";
import { collegeAdminMediaPreviewUrl } from "@/lib/media/tenant-media-space";
import { toastSuccess } from "@/lib/toast";
import {
  LEADER_BADGE_COLORS,
  leadershipSchema,
  type LeadershipInput,
} from "@/shared/validation/homepage-sections.validation";

import { AdminEditDialog } from "./admin-edit-dialog";
import { AdminSectionCard } from "./admin-section-card";

export const DEFAULT_LEADERSHIP: LeadershipRecord = {
  enabled: false,
  eyebrow: "Meet Our Team",
  sectionTitle: "Our College Leadership",
  subtitle: "Meet the distinguished members leading our institution.",
  items: [],
};

const MAX_LEADERS = 24;

type Editing = { mode: "create" } | { mode: "edit"; id: string } | null;

const inputClass =
  "mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400";

function newLeader(): LeaderRecord {
  return {
    id: `leader-${Date.now().toString(36)}`,
    name: "",
    role: "",
    badgeColor: "primary",
    photoMediaId: null,
    photoUrl: null,
  };
}

/** What is saved: the API works out photo URLs itself. */
function toInput(data: LeadershipRecord): LeadershipInput {
  return {
    enabled: data.enabled,
    eyebrow: data.eyebrow,
    sectionTitle: data.sectionTitle,
    subtitle: data.subtitle,
    items: data.items.map((item) => ({
      id: item.id,
      name: item.name,
      role: item.role,
      badgeColor: item.badgeColor,
      photoMediaId: item.photoMediaId,
    })),
  };
}

function photoPreview(item: LeaderRecord) {
  return collegeAdminMediaPreviewUrl({ mediaId: item.photoMediaId, url: item.photoUrl });
}

export function LeadershipView({ tenantId, initial }: { tenantId: string; initial: LeadershipRecord }) {
  const { confirm } = useAppDialog();
  const [data, setData] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [editingSection, setEditingSection] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);

  async function save(next: LeadershipRecord, message: string) {
    const parsed = leadershipSchema.safeParse(toInput(next));
    if (!parsed.success) {
      handleGlobalApiError(
        new Error(parsed.error.issues[0]?.message ?? "Check the leadership fields"),
        "Check the leadership fields",
      );
      return false;
    }
    setSaving(true);
    try {
      const saved = await patchHomepageSections({ leadership: parsed.data });
      setData(saved.leadership ?? next);
      toastSuccess(message);
      return true;
    } catch (error) {
      handleGlobalApiError(error, "Could not save leadership");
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

  async function remove(item: LeaderRecord) {
    const ok = await confirm({
      title: "Remove member",
      message: `Remove ${item.name} from the homepage leadership section?`,
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    void save({ ...data, items: data.items.filter((entry) => entry.id !== item.id) }, "Member removed");
  }

  const editingItem =
    editing?.mode === "edit" ? data.items.find((item) => item.id === editing.id) : undefined;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-slate-900">Leadership</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          An optional homepage section introducing the people who lead the college: photo, name and
          role.
        </p>
      </div>

      <AdminSectionCard
        title="Our College Leadership section"
        description="Turn it on to show it on the homepage, after the courses."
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
            The section is on but stays hidden until you add a member.
          </p>
        ) : null}
      </AdminSectionCard>

      <AdminSectionCard
        title={`Members (${data.items.length})`}
        description={`Shown in this order. Up to ${MAX_LEADERS} people.`}
        headerAside={
          <button
            type="button"
            disabled={saving || data.items.length >= MAX_LEADERS}
            onClick={() => setEditing({ mode: "create" })}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sidebar px-3 text-[12.5px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Add member
          </button>
        }
      >
        {data.items.length === 0 ? (
          <p className="py-6 text-center text-[12.5px] text-slate-500">No members yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((item, index) => {
              const src = photoPreview(item);
              return (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <div className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" className="h-full w-full object-cover object-top" />
                    ) : (
                      <UserRound className="h-5 w-5 text-slate-300" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-900">{item.name}</p>
                    <span
                      className={cn(
                        "mt-1 inline-flex max-w-full truncate rounded-full px-2 py-0.5 text-[11px] font-medium",
                        leaderBadgeClass(item.badgeColor),
                      )}
                    >
                      {item.role}
                    </span>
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

      <AdminEditDialog open={editingSection} title="Edit section headings" onClose={() => setEditingSection(false)}>
        <HeadingsForm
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
        title={editing?.mode === "edit" ? "Edit member" : "Add member"}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <LeaderForm
            key={editing.mode === "edit" ? editing.id : "create"}
            tenantId={tenantId}
            initial={editingItem ?? newLeader()}
            saving={saving}
            onCancel={() => setEditing(null)}
            onSave={async (leader) => {
              const exists = data.items.some((item) => item.id === leader.id);
              const items = exists
                ? data.items.map((item) => (item.id === leader.id ? leader : item))
                : [...data.items, leader];
              if (await save({ ...data, items }, exists ? "Member updated" : "Member added")) {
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

function HeadingsForm({
  initial,
  saving,
  onCancel,
  onSave,
}: {
  initial: LeadershipRecord;
  saving: boolean;
  onCancel: () => void;
  onSave: (headings: Pick<LeadershipRecord, "eyebrow" | "sectionTitle" | "subtitle">) => void;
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
        <input value={eyebrow} maxLength={60} onChange={(e) => setEyebrow(e.target.value)} className={inputClass} placeholder="Meet Our Team" />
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

function LeaderForm({
  tenantId,
  initial,
  saving,
  onCancel,
  onSave,
}: {
  tenantId: string;
  initial: LeaderRecord;
  saving: boolean;
  onCancel: () => void;
  onSave: (leader: LeaderRecord) => void;
}) {
  const [leader, setLeader] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const src = photoPreview(leader);

  async function onFile(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadCollegeMedia(tenantId, "image", file);
      setLeader((prev) => ({ ...prev, photoMediaId: media.id, photoUrl: media.url || media.readUrl || null }));
    } catch (error) {
      handleGlobalApiError(error, "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ ...leader, name: leader.name.trim(), role: leader.role.trim() });
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div>
        <span className="text-[12px] font-medium text-slate-700">Photo</span>
        <div className="mt-1 flex items-center gap-3">
          <div className="flex aspect-[4/5] w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-200 bg-slate-50">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="h-full w-full object-cover object-top" />
            ) : (
              <UserRound className="h-8 w-8 text-slate-300" strokeWidth={1.25} />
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
              {uploading ? "Uploading…" : src ? "Replace photo" : "Upload photo"}
            </button>
            {src ? (
              <button
                type="button"
                onClick={() => setLeader((prev) => ({ ...prev, photoMediaId: null, photoUrl: null }))}
                className="text-left text-[12px] font-medium text-slate-500 hover:text-red-600"
              >
                Remove photo
              </button>
            ) : null}
            <p className="text-[11px] text-slate-400">Portrait (4:5) JPG, PNG or WebP.</p>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => void onFile(event.target.files)}
        />
      </div>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">
          Name <span className="text-red-500">*</span>
        </span>
        <input
          value={leader.name}
          required
          maxLength={120}
          placeholder="Dr. Sushila Kumari"
          onChange={(e) => setLeader((prev) => ({ ...prev, name: e.target.value }))}
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="text-[12px] font-medium text-slate-700">
          Role <span className="text-red-500">*</span>
        </span>
        <input
          value={leader.role}
          required
          maxLength={120}
          placeholder="Principal"
          onChange={(e) => setLeader((prev) => ({ ...prev, role: e.target.value }))}
          className={inputClass}
        />
      </label>
      <fieldset>
        <legend className="text-[12px] font-medium text-slate-700">Badge colour</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {LEADER_BADGE_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-pressed={leader.badgeColor === color}
              onClick={() => setLeader((prev) => ({ ...prev, badgeColor: color }))}
              className={cn(
                "rounded-full px-3 py-1 text-[11.5px] font-medium ring-offset-2 transition-shadow",
                leaderBadgeClass(color),
                leader.badgeColor === color ? "ring-2 ring-slate-400" : "opacity-80 hover:opacity-100",
              )}
            >
              {leader.role.trim() && leader.badgeColor === color ? leader.role : LEADER_BADGE_LABEL[color]}
            </button>
          ))}
        </div>
      </fieldset>
      <FormButtons saving={saving || uploading} onCancel={onCancel} label="Save member" />
    </form>
  );
}
