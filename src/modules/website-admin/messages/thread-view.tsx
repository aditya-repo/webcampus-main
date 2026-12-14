import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/cn";

import { MessageAttachmentsList, type MessageAttachmentItem } from "./message-attachments-list";
import { ReplyBox, ThreadLiveUpdates, ThreadToolbar } from "./messages-client";
import { RichMessage } from "./rich-message";
import { avatarHue, formatFullDate, initials } from "./message-format";

/** One conversation, oldest message first, with a reply box at the end. */

export type ThreadDetail = {
  thread: {
    id: string;
    collegeName: string;
    subject: string;
    unread: boolean;
    starred: boolean;
    archived: boolean;
  };
  messages: Array<{
    id: string;
    senderType: "platform" | "college";
    senderName: string;
    body: string;
    content?: unknown;
    attachments?: MessageAttachmentItem[];
    createdAt: string;
  }>;
};

export function ThreadView({
  side,
  basePath,
  api,
  data,
  replyDisabledReason,
}: {
  side: "platform" | "college";
  basePath: string;
  api: string;
  data: ThreadDetail;
  replyDisabledReason?: string;
}) {
  const { thread, messages } = data;
  const inboxHref = thread.archived ? `${basePath}?folder=archived` : basePath;
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <ThreadLiveUpdates api={api} threadId={thread.id} unread={thread.unread} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={inboxHref} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to {thread.archived ? "Archived" : "Inbox"}
        </Link>
        <ThreadToolbar api={api} inboxHref={inboxHref} threadId={thread.id} starred={thread.starred} archived={thread.archived} />
      </div>

      <header className="flex flex-wrap items-center gap-2">
        <h1 className="text-[20px] font-semibold text-slate-900">{thread.subject}</h1>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11.5px] font-medium text-slate-600">
          {side === "platform" ? thread.collegeName : "WebCampus team"}
        </span>
      </header>

      <ol className="space-y-3">
        {messages.map((message) => {
          const mine = message.senderType === side;
          const team = message.senderType === "platform" ? "WebCampus team" : `${thread.collegeName} staff`;
          return (
            <li
              key={message.id}
              className={cn(
                "rounded-xl border bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
                mine ? "border-sky-100" : "border-slate-200",
              )}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                  style={{ backgroundColor: `hsl(${avatarHue(message.senderName)} 55% 42%)` }}
                >
                  {initials(message.senderName)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-slate-900">
                    {message.senderName}
                    {mine ? <span className="ml-1.5 font-normal text-slate-400">(you)</span> : null}
                  </div>
                  <div className="text-[12px] text-slate-500">{team}</div>
                </div>
                <time dateTime={message.createdAt} className="text-[12px] text-slate-500">
                  {formatFullDate(message.createdAt)}
                </time>
              </div>
              <div className="mt-3 text-[13.5px] leading-relaxed break-words text-slate-800 sm:pl-12">
                <RichMessage content={message.content} body={message.body} />
              </div>
              <MessageAttachmentsList api={api} attachments={message.attachments ?? []} />
            </li>
          );
        })}
      </ol>

      <ReplyBox api={api} threadId={thread.id} disabledReason={replyDisabledReason} />
    </div>
  );
}
