"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { patchHomepageSections } from "@/lib/api/homepage-sections";
import { handleFormApiError, type FieldErrorsState } from "@/lib/api/handle-api-error";
import { toastSuccess } from "@/lib/toast";
import {
  footerLinksSchema,
  type FooterLinksInput,
} from "@/shared/validation/homepage-sections.validation";

const FALLBACK: FooterLinksInput = {
  quickLinks: {
    title: "Quick Links",
    links: [
      { id: "quick-sitemap", label: "Sitemap", href: "/sitemap.xml" },
      { id: "quick-rti", label: "RTI", href: "#rti" },
      { id: "quick-icc", label: "ICC", href: "#icc" },
      { id: "quick-sc-st", label: "SC/ST Cell", href: "#sc-st-cell" },
      { id: "quick-ews", label: "EWS", href: "#ews" },
    ],
  },
  importantLinks: {
    title: "Important Links",
    links: [
      { id: "important-webmail", label: "Webmail", href: "#webmail" },
      { id: "important-intranet", label: "Intranet", href: "#intranet" },
      { id: "important-library", label: "Library", href: "#library" },
      { id: "important-hpc", label: "HPC Facility", href: "#hpc" },
      { id: "important-cms", label: "CMS Login", href: "/admin" },
    ],
  },
};

type ColumnKey = "quickLinks" | "importantLinks";

function newLink() {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `link-${Date.now()}`;
  return { id, label: "", href: "" };
}

export function FooterLinksEditor({ initial }: { initial: FooterLinksInput | null }) {
  const start = initial ?? FALLBACK;
  const [quickLinks, setQuickLinks] = useState(start.quickLinks);
  const [importantLinks, setImportantLinks] = useState(start.importantLinks);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsState>({});

  const columns: { key: ColumnKey; heading: string; value: FooterLinksInput["quickLinks"] }[] = [
    { key: "quickLinks", heading: "Quick links", value: quickLinks },
    { key: "importantLinks", heading: "Important links", value: importantLinks },
  ];

  function updateColumn(key: ColumnKey, next: FooterLinksInput["quickLinks"]) {
    if (key === "quickLinks") setQuickLinks(next);
    else setImportantLinks(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = footerLinksSchema.safeParse({ quickLinks, importantLinks });
    if (!parsed.success) {
      const next: FieldErrorsState = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path.join(".");
        if (path && !next[path]) next[path] = issue.message;
      }
      setFieldErrors(next);
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      const saved = await patchHomepageSections({ footerLinks: parsed.data });
      if (saved.footerLinks) {
        setQuickLinks(saved.footerLinks.quickLinks);
        setImportantLinks(saved.footerLinks.importantLinks);
      }
      toastSuccess("Footer links saved");
    } catch (error) {
      handleFormApiError(error, {
        setFieldErrors,
        fallback: "Could not save footer links",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-900">Footer links</h3>
          <p className="mt-0.5 text-[12px] text-slate-500">
            Titles and URLs shown in the two footer columns.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-8 items-center rounded-lg bg-sidebar px-3 text-[12px] font-medium text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save footer links"}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {columns.map((column) => (
          <section key={column.key} className="rounded-lg border border-slate-200 p-3">
            <label className="block">
              <span className="text-[11px] font-medium text-slate-700">Column title</span>
              <input
                value={column.value.title}
                onChange={(event) =>
                  updateColumn(column.key, { ...column.value, title: event.target.value })
                }
                className="mt-1 h-8 w-full rounded-md border border-slate-200 px-2 text-[12px] outline-none focus:border-slate-300"
              />
              {fieldErrors[`${column.key}.title`] ? (
                <p className="mt-0.5 text-[10px] text-red-600">{fieldErrors[`${column.key}.title`]}</p>
              ) : null}
            </label>

            <ul className="mt-3 space-y-2">
              {column.value.links.map((link, index) => (
                <li key={link.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                  <label className="block">
                    <span className="sr-only">Title</span>
                    <input
                      value={link.label}
                      placeholder="Title"
                      onChange={(event) => {
                        const links = column.value.links.slice();
                        links[index] = { ...link, label: event.target.value };
                        updateColumn(column.key, { ...column.value, links });
                      }}
                      className="h-8 w-full rounded-md border border-slate-200 px-2 text-[12px] outline-none focus:border-slate-300"
                    />
                    {fieldErrors[`${column.key}.links.${index}.label`] ? (
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {fieldErrors[`${column.key}.links.${index}.label`]}
                      </p>
                    ) : null}
                  </label>
                  <label className="block">
                    <span className="sr-only">URL</span>
                    <input
                      value={link.href}
                      placeholder="/path or https://"
                      onChange={(event) => {
                        const links = column.value.links.slice();
                        links[index] = { ...link, href: event.target.value };
                        updateColumn(column.key, { ...column.value, links });
                      }}
                      className="h-8 w-full rounded-md border border-slate-200 px-2 text-[12px] outline-none focus:border-slate-300"
                    />
                    {fieldErrors[`${column.key}.links.${index}.href`] ? (
                      <p className="mt-0.5 text-[10px] text-red-600">
                        {fieldErrors[`${column.key}.links.${index}.href`]}
                      </p>
                    ) : null}
                  </label>
                  <button
                    type="button"
                    aria-label="Remove link"
                    onClick={() =>
                      updateColumn(column.key, {
                        ...column.value,
                        links: column.value.links.filter((item) => item.id !== link.id),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={column.value.links.length >= 12}
              onClick={() =>
                updateColumn(column.key, {
                  ...column.value,
                  links: [...column.value.links, newLink()],
                })
              }
              className="mt-3 inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              Add link
            </button>
          </section>
        ))}
      </div>
    </form>
  );
}
