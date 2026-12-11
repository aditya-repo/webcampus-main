"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";

import {
  listContactMessages,
  type ContactMessageList,
  type ContactMessageRecord,
} from "@/lib/api/college-contact-messages";
import { handleGlobalApiError } from "@/lib/api/handle-api-error";
import { cn } from "@/lib/cn";
import type { CollegeDetail } from "@/modules/colleges/types";
import {
  CONTACT_FORM_TYPES,
  contactFormTypeBySlug,
  type ContactFormType,
} from "@/shared/validation/college-contact-message.validation";

const PAGE_SIZE = 20;
const COLUMN_COUNT = 8;

type LoadedPage = { key: string; list: ContactMessageList | null };

function formatReceived(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pageNumbers(current: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = [...new Set([1, total, current, current - 1, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const result: Array<number | "gap"> = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

type ContactMessagesViewProps = {
  college: CollegeDetail;
  formType: ContactFormType;
};

/** One table per public form; all forms share the same columns. */
export function ContactMessagesView({ college, formType }: ContactMessagesViewProps) {
  const type = contactFormTypeBySlug(formType) ?? CONTACT_FORM_TYPES[0];
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [loaded, setLoaded] = useState<LoadedPage | null>(null);

  const requestKey = JSON.stringify([page, search, reloadToken]);
  const loading = loaded?.key !== requestKey;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const key = JSON.stringify([page, search, reloadToken]);
    listContactMessages({ formType, page, pageSize: PAGE_SIZE, search })
      .then((list) => {
        if (active) setLoaded({ key, list });
      })
      .catch((error) => {
        if (!active) return;
        handleGlobalApiError(error, "Could not load contact form messages");
        setLoaded({ key, list: null });
      });
    return () => {
      active = false;
    };
  }, [formType, page, search, reloadToken]);

  const list = loaded?.list ?? null;
  const rows = list?.data ?? [];
  const total = list?.meta.total ?? 0;
  const totalPages = list?.meta.totalPages ?? 1;
  const counts = list?.counts ?? null;
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] text-slate-400">
            {college.name} / Contact Form / {type.label}
          </p>
          <h2 className="mt-1 text-[20px] font-semibold tracking-tight text-slate-900">{type.label}</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Sent by visitors from the{" "}
            <a href={type.path} target="_blank" rel="noreferrer" className="font-medium text-blue-700 hover:underline">
              {type.path}
            </a>{" "}
            page of your website, newest first.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReloadToken((token) => token + 1)}
          disabled={loading}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} strokeWidth={1.75} />
          Refresh
        </button>
      </div>

      <nav aria-label="Contact forms" className="flex flex-wrap gap-2">
        {CONTACT_FORM_TYPES.map((item) => {
          const active = item.slug === formType;
          return (
            <Link
              key={item.slug}
              href={`/admin/contact-forms/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[12.5px] font-medium",
                active
                  ? "border-sidebar bg-sidebar text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-md px-1.5 text-[11px]",
                  active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
                )}
              >
                {counts ? counts[item.slug] : "–"}
              </span>
            </Link>
          );
        })}
      </nav>

      <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">Search messages</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, student ID, email, mobile, subject"
              className="h-9 w-full rounded-lg border border-slate-200 pl-8 pr-3 text-[12.5px] outline-none focus:border-slate-400"
            />
          </label>
          <p className="text-[12.5px] text-slate-500">
            {total} {total === 1 ? "message" : "messages"}
            {search ? " found" : " received"}
          </p>
        </div>

        <div className="max-w-full overflow-x-auto">
          <table className={cn("w-full min-w-[1100px] border-collapse text-left text-[13px]", loading && list && "opacity-60")}>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[12.5px] font-semibold text-slate-700">
                <th className="w-16 whitespace-nowrap px-3 py-3">Sr No</th>
                <th className="min-w-[150px] px-3 py-3">Name</th>
                <th className="whitespace-nowrap px-3 py-3">College Student ID</th>
                <th className="px-3 py-3">Email ID</th>
                <th className="px-3 py-3">Mobile</th>
                <th className="min-w-[160px] px-3 py-3">Subject</th>
                <th className="min-w-[280px] px-3 py-3">Message</th>
                <th className="whitespace-nowrap px-3 py-3">Received</th>
              </tr>
            </thead>
            <tbody>
              {loading && !list ? (
                <MessageRow>Loading messages…</MessageRow>
              ) : rows.length === 0 ? (
                <MessageRow>
                  {search
                    ? "No messages match this search."
                    : `No messages yet. Messages sent from your website’s ${type.label} page will appear here.`}
                </MessageRow>
              ) : (
                rows.map((row, index) => (
                  <ContactMessageRow key={row.id} row={row} serial={pageStart + index + 1} />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-slate-500">
            {total === 0
              ? "Showing 0 messages"
              : `Showing ${pageStart + 1} to ${Math.min(pageStart + rows.length, total)} of ${total} messages`}
          </p>
          {totalPages > 1 ? (
            <div className="flex items-center gap-1">
              <PageButton disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} label="Previous page">
                <ChevronLeft className="h-4 w-4" />
              </PageButton>
              {pageNumbers(currentPage, totalPages).map((item, index) =>
                item === "gap" ? (
                  <span key={`gap-${index}`} className="px-1 text-slate-400">
                    …
                  </span>
                ) : (
                  <PageButton key={item} active={item === currentPage} onClick={() => setPage(item)}>
                    {item}
                  </PageButton>
                ),
              )}
              <PageButton disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} label="Next page">
                <ChevronRight className="h-4 w-4" />
              </PageButton>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function ContactMessageRow({ row, serial }: { row: ContactMessageRecord; serial: number }) {
  const [expanded, setExpanded] = useState(false);
  const long = row.message.length > 160 || row.message.includes("\n");

  return (
    <tr className="border-b border-slate-100 align-top last:border-b-0 hover:bg-slate-50/60">
      <td className="px-3 py-3 text-slate-500">{serial}</td>
      <td className="px-3 py-3 font-semibold text-slate-900">{row.name}</td>
      <td className="px-3 py-3 text-slate-700">{row.studentId || "—"}</td>
      <td className="px-3 py-3">
        <a href={`mailto:${row.email}`} className="break-all text-blue-700 hover:underline">
          {row.email}
        </a>
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <a href={`tel:${row.mobile.replace(/[^\d+]/g, "")}`} className="text-slate-700 hover:underline">
          {row.mobile}
        </a>
      </td>
      <td className="px-3 py-3 font-medium text-slate-800">{row.subject}</td>
      <td className="px-3 py-3 text-slate-700">
        <p className={cn("whitespace-pre-wrap break-words", !expanded && "line-clamp-2")}>{row.message}</p>
        {long ? (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="mt-1 text-[12px] font-medium text-blue-700 hover:underline"
          >
            {expanded ? "Show less" : "Read full message"}
          </button>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatReceived(row.createdAt)}</td>
    </tr>
  );
}

function MessageRow({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={COLUMN_COUNT} className="px-4 py-12 text-center text-[13px] text-slate-500">
        {children}
      </td>
    </tr>
  );
}

function PageButton({
  children,
  onClick,
  disabled,
  active,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[12.5px] font-medium",
        active ? "bg-sidebar text-white" : "text-slate-600 hover:bg-slate-100",
        "disabled:pointer-events-none disabled:opacity-40",
      )}
    >
      {children}
    </button>
  );
}
