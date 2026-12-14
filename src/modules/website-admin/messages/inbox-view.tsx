import Link from "next/link";
import { Archive, ChevronLeft, ChevronRight, Inbox, MailOpen, Paperclip, Search, Send, Star } from "lucide-react";

import { cn } from "@/lib/cn";
import type { MessageFolder } from "@/shared/validation/message-thread.validation";

import { ComposeButton, StarToggle } from "./messages-client";
import { formatListDate } from "./message-format";

/**
 * A Gmail-style inbox: folders on the left, conversations on the right.
 * Shared by the control plane (side "platform") and copied to the college app.
 */

export type InboxThread = {
  id: string;
  collegeName: string;
  subject: string;
  messageCount: number;
  lastMessageAt: string;
  lastSenderType: "platform" | "college";
  lastSenderName: string;
  lastSnippet: string;
  hasAttachments?: boolean;
  unread: boolean;
  starred: boolean;
};

export type InboxData = {
  total: number;
  page: number;
  pages: number;
  unreadCount: number;
  threads: InboxThread[];
};

const FOLDERS: Array<{ id: MessageFolder; label: string; icon: typeof Inbox }> = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "unread", label: "Unread", icon: MailOpen },
  { id: "starred", label: "Starred", icon: Star },
  { id: "sent", label: "Sent", icon: Send },
  { id: "archived", label: "Archived", icon: Archive },
];

function href(basePath: string, query: { folder: MessageFolder; search: string; page?: number; college?: string | null }) {
  const params = new URLSearchParams();
  if (query.folder !== "inbox") params.set("folder", query.folder);
  if (query.search) params.set("q", query.search);
  if (query.college) params.set("college", query.college);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const text = params.toString();
  return text ? `${basePath}?${text}` : basePath;
}

export function InboxView({
  side,
  basePath,
  api,
  data,
  folder,
  search,
  now,
  colleges,
  collegeFilter,
  recipientLabel,
}: {
  side: "platform" | "college";
  basePath: string;
  api: string;
  data: InboxData;
  folder: MessageFolder;
  search: string;
  now: number;
  /** Control plane: colleges to write to and filter by. */
  colleges?: Array<{ id: string; name: string }>;
  collegeFilter?: string | null;
  /** College side: who new messages go to. */
  recipientLabel?: string;
}) {
  const first = data.total === 0 ? 0 : (data.page - 1) * 25 + 1;
  const last = Math.min(data.total, data.page * 25);
  const emptyText =
    search || collegeFilter
      ? "No conversations match your search"
      : folder === "inbox"
        ? "Your inbox is empty"
        : `Nothing in ${FOLDERS.find((entry) => entry.id === folder)?.label ?? "this folder"}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {/* One row at every screen size: Compose on the left, folders on the right (scrolling sideways if narrow). */}
      <nav aria-label="Folders" className="flex min-w-0 items-center gap-3">
        <ComposeButton
          api={api}
          basePath={basePath}
          colleges={colleges}
          defaultCollegeId={collegeFilter}
          recipientLabel={recipientLabel}
        />
        <ul className="ml-auto flex min-w-0 gap-1 overflow-x-auto">
          {FOLDERS.map((entry) => {
            const active = entry.id === folder;
            const Icon = entry.icon;
            return (
              <li key={entry.id}>
                <Link
                  href={href(basePath, { folder: entry.id, search: "", college: collegeFilter })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] whitespace-nowrap",
                    active ? "bg-sky-100 font-semibold text-sky-900" : "text-slate-700 hover:bg-slate-100",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex-1">{entry.label}</span>
                  {entry.id === "inbox" && data.unreadCount > 0 ? (
                    <span className="text-[12px] font-semibold">{data.unreadCount}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <form action={basePath} method="get" className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          {folder !== "inbox" ? <input type="hidden" name="folder" value={folder} /> : null}
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full bg-slate-100 px-4 focus-within:bg-white focus-within:ring-1 focus-within:ring-slate-300">
            <Search className="h-4 w-4 text-slate-400" aria-hidden />
            <span className="sr-only">Search messages</span>
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder={side === "platform" ? "Search subject, message or college" : "Search subject or message"}
              className="w-full bg-transparent text-[13px] text-slate-800 outline-none"
            />
          </label>
          {colleges ? (
            <select
              name="college"
              defaultValue={collegeFilter ?? ""}
              aria-label="College"
              className="h-10 max-w-[220px] rounded-full border border-slate-200 bg-white px-3 text-[12.5px] text-slate-700"
            >
              <option value="">All colleges</option>
              {colleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name}
                </option>
              ))}
            </select>
          ) : null}
          <button type="submit" className="h-10 rounded-full bg-slate-900 px-4 text-[12.5px] font-semibold text-white hover:bg-slate-800">
            Search
          </button>
          <div className="ml-auto flex items-center gap-1 text-[12px] text-slate-500">
            <span>
              {first}–{last} of {data.total}
            </span>
            <Link
              aria-label="Newer"
              aria-disabled={data.page <= 1}
              href={href(basePath, { folder, search, college: collegeFilter, page: data.page - 1 })}
              className={cn("rounded-full p-1.5 hover:bg-slate-100", data.page <= 1 && "pointer-events-none opacity-30")}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              aria-label="Older"
              aria-disabled={data.page >= data.pages}
              href={href(basePath, { folder, search, college: collegeFilter, page: data.page + 1 })}
              className={cn("rounded-full p-1.5 hover:bg-slate-100", data.page >= data.pages && "pointer-events-none opacity-30")}
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </form>

        {data.threads.length === 0 ? (
          <p className="px-6 py-16 text-center text-[13px] text-slate-500">{emptyText}</p>
        ) : (
          <ul>
            {data.threads.map((thread) => {
              const fromMe = thread.lastSenderType === side;
              const who = side === "platform" ? thread.collegeName : fromMe ? "Me" : "WebCampus team";
              return (
                <li
                  key={thread.id}
                  className={cn(
                    "group relative flex items-center gap-2 border-b border-slate-100 px-2 py-2 last:border-0 hover:z-10 hover:shadow-[inset_1px_0_0_#dadce0,inset_-1px_0_0_#dadce0,0_1px_2px_0_rgba(60,64,67,0.3)]",
                    thread.unread ? "bg-white" : "bg-slate-50/70",
                  )}
                >
                  <StarToggle api={api} threadId={thread.id} starred={thread.starred} />
                  <Link
                    href={`${basePath}/${thread.id}`}
                    className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 sm:grid-cols-[180px_minmax(0,1fr)_auto]"
                  >
                    <span className={cn("truncate text-[13px]", thread.unread ? "font-bold text-slate-900" : "text-slate-700")}>
                      {who}
                      {thread.messageCount > 1 ? (
                        <span className="ml-1 font-normal text-slate-400">{thread.messageCount}</span>
                      ) : null}
                    </span>
                    <span className="col-span-2 row-start-2 truncate text-[13px] sm:col-span-1 sm:col-start-2 sm:row-start-1">
                      <span className={thread.unread ? "font-bold text-slate-900" : "text-slate-800"}>{thread.subject}</span>
                      <span className="text-slate-500">
                        {" "}
                        – {fromMe ? "You: " : ""}
                        {thread.lastSnippet}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "col-start-2 row-start-1 text-right text-[12px] whitespace-nowrap sm:col-start-3 sm:row-start-1",
                        thread.unread ? "font-bold text-slate-900" : "text-slate-500",
                      )}
                    >
                      {thread.hasAttachments ? (
                        <Paperclip className="mr-1.5 inline h-3.5 w-3.5 align-[-2px] text-slate-400" aria-label="Has attachments" />
                      ) : null}
                      {formatListDate(thread.lastMessageAt, now)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
