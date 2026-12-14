"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { EditorContent, useEditorState, type Editor } from "@tiptap/react";
import { Archive, ArchiveRestore, Mail, Send, SquarePen, Star, X } from "lucide-react";

import { apiPatch, apiPost } from "@/lib/api/http";
import { cn } from "@/lib/cn";
import { toastError, toastSuccess } from "@/lib/toast";

import {
  AttachButton,
  AttachmentTray,
  editorContent,
  FormattingToolbar,
  useAttachments,
  useMessageEditor,
} from "./message-composer";

/**
 * The interactive parts of the inbox. `api` is where conversations live:
 * POST api (new), PATCH api/:id (read, star, archive), POST api/:id/replies.
 */

type Patch = { read?: boolean; starred?: boolean; archived?: boolean };

function useThreadPatch(api: string, threadId: string) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  async function patch(changes: Patch, message?: string) {
    setBusy(true);
    try {
      await apiPatch(`${api}/${encodeURIComponent(threadId)}`, changes);
      if (message) toastSuccess(message);
      startTransition(() => router.refresh());
      return true;
    } catch (error) {
      toastError(error, "Could not update the conversation");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { patch, busy: busy || pending };
}

export function StarToggle({ api, threadId, starred }: { api: string; threadId: string; starred: boolean }) {
  const { patch, busy } = useThreadPatch(api, threadId);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void patch({ starred: !starred });
      }}
      aria-pressed={starred}
      aria-label={starred ? "Remove star" : "Star conversation"}
      className="rounded p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-500 disabled:opacity-60"
    >
      <Star className={cn("h-4 w-4", starred && "fill-amber-400 text-amber-500")} aria-hidden />
    </button>
  );
}

/** Star, archive and mark unread, above an open conversation. */
export function ThreadToolbar({
  api,
  inboxHref,
  threadId,
  starred,
  archived,
}: {
  api: string;
  inboxHref: string;
  threadId: string;
  starred: boolean;
  archived: boolean;
}) {
  const router = useRouter();
  const { patch, busy } = useThreadPatch(api, threadId);
  const button =
    "inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={busy} className={button} onClick={() => void patch({ starred: !starred })}>
        <Star className={cn("h-3.5 w-3.5", starred && "fill-amber-400 text-amber-500")} aria-hidden />
        {starred ? "Starred" : "Star"}
      </button>
      <button
        type="button"
        disabled={busy}
        className={button}
        onClick={async () => {
          if (await patch({ archived: !archived }, archived ? "Moved to inbox" : "Archived")) router.push(inboxHref);
        }}
      >
        {archived ? <ArchiveRestore className="h-3.5 w-3.5" aria-hidden /> : <Archive className="h-3.5 w-3.5" aria-hidden />}
        {archived ? "Move to inbox" : "Archive"}
      </button>
      <button
        type="button"
        disabled={busy}
        className={button}
        onClick={async () => {
          if (await patch({ read: false }, "Marked as unread")) router.push(inboxHref);
        }}
      >
        <Mail className="h-3.5 w-3.5" aria-hidden />
        Mark unread
      </button>
    </div>
  );
}

/**
 * Marks the conversation read when it is opened, and looks for new replies
 * every 20 seconds while the tab is visible.
 */
export function ThreadLiveUpdates({ api, threadId, unread }: { api: string; threadId: string; unread: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!unread) return;
    apiPatch(`${api}/${encodeURIComponent(threadId)}`, { read: true })
      .then(() => router.refresh())
      .catch(() => undefined);
  }, [api, threadId, unread, router]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}

function sendPayload(editor: Editor | null, attachmentIds: string[]) {
  const content = editorContent(editor);
  return { ...(content ? { content } : {}), attachmentIds };
}

function hasSomethingToSend(editor: Editor | null, attachments: ReturnType<typeof useAttachments>) {
  return Boolean((editor && !editor.isEmpty) || attachments.ids.length > 0);
}

export function ReplyBox({ api, threadId, disabledReason }: { api: string; threadId: string; disabledReason?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();
  const attachments = useAttachments(`${api}/attachments`);
  const sendRef = useRef<() => void>(() => undefined);
  const editor = useMessageEditor("Write a reply…", () => sendRef.current());
  // Re-render when the text changes, so Send turns on and off.
  useEditorState({ editor, selector: ({ editor: current }) => current?.isEmpty ?? true });

  const ready = hasSomethingToSend(editor, attachments) && !attachments.uploading && !busy;

  async function send() {
    if (!ready) return;
    setBusy(true);
    try {
      await apiPost(`${api}/${encodeURIComponent(threadId)}/replies`, sendPayload(editor, attachments.ids));
      editor?.commands.clearContent();
      attachments.clear();
      startTransition(() => router.refresh());
    } catch (error) {
      toastError(error, "Could not send the reply");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    sendRef.current = () => void send();
  });

  if (disabledReason) {
    return <p className="rounded-xl border border-dashed border-slate-200 px-4 py-3 text-[12.5px] text-slate-500">{disabledReason}</p>;
  }
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-slate-300">
      <EditorContent editor={editor} aria-label="Reply" />
      <AttachmentTray attachments={attachments} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FormattingToolbar editor={editor}>
          <AttachButton onFiles={attachments.add} />
          <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden />
        </FormattingToolbar>
        <div className="flex items-center gap-3 px-3 py-1.5">
          <span className="hidden text-[11.5px] text-slate-400 sm:inline">
            {attachments.uploading ? "Waiting for uploads…" : "Ctrl + Enter to send"}
          </span>
          <button
            type="button"
            onClick={() => void send()}
            disabled={!ready}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[12.5px] font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" aria-hidden />
            {busy ? "Sending…" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A Gmail-style compose window in the bottom corner. */
export function ComposeButton({
  api,
  basePath,
  colleges,
  defaultCollegeId,
  recipientLabel,
}: {
  api: string;
  basePath: string;
  /** Control plane only: who to write to. */
  colleges?: Array<{ id: string; name: string }>;
  defaultCollegeId?: string | null;
  /** College side: who the message goes to. */
  recipientLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-100 px-5 text-[13px] font-semibold text-sky-900 shadow-sm hover:bg-sky-200"
      >
        <SquarePen className="h-4 w-4" aria-hidden />
        Compose
      </button>
      {open ? (
        <ComposeWindow
          api={api}
          basePath={basePath}
          colleges={colleges}
          defaultCollegeId={defaultCollegeId}
          recipientLabel={recipientLabel}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function ComposeWindow({
  api,
  basePath,
  colleges,
  defaultCollegeId,
  recipientLabel,
  onClose,
}: {
  api: string;
  basePath: string;
  colleges?: Array<{ id: string; name: string }>;
  defaultCollegeId?: string | null;
  recipientLabel?: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [tenantId, setTenantId] = useState(defaultCollegeId ?? "");
  const [subject, setSubject] = useState("");
  const [busy, setBusy] = useState(false);
  // The control plane uploads files for the chosen college.
  const fields = useMemo(() => (colleges ? { tenantId } : undefined), [colleges, tenantId]);
  const attachments = useAttachments(`${api}/attachments`, fields);
  const sendRef = useRef<() => void>(() => undefined);
  const editor = useMessageEditor("Write your message…", () => sendRef.current());
  useEditorState({ editor, selector: ({ editor: current }) => current?.isEmpty ?? true });

  const needsCollege = colleges !== undefined && !tenantId;
  const ready = !busy && !needsCollege && subject.trim() !== "" && hasSomethingToSend(editor, attachments) && !attachments.uploading;

  async function send() {
    if (!ready) return;
    setBusy(true);
    try {
      const payload = { subject, ...sendPayload(editor, attachments.ids) };
      const created = await apiPost<{ id: string }>(api, colleges ? { tenantId, ...payload } : payload);
      attachments.clear();
      toastSuccess("Message sent");
      onClose();
      router.push(`${basePath}/${created.id}`);
    } catch (error) {
      toastError(error, "Could not send the message");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    sendRef.current = () => void send();
  });

  function discard() {
    attachments.discard();
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-label="New message"
      className="fixed right-4 bottom-4 z-50 flex max-h-[calc(100svh-2rem)] w-[min(560px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
    >
      <div className="flex items-center justify-between bg-slate-800 px-4 py-2.5 text-white">
        <span className="text-[13px] font-semibold">New message</span>
        <button type="button" onClick={discard} aria-label="Close and discard" className="rounded p-1 hover:bg-white/10">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {colleges ? (
        <label className="flex items-center gap-2 border-b border-slate-100 px-4">
          <span className="text-[12.5px] text-slate-500">To</span>
          <select
            required
            value={tenantId}
            // Files are stored with the college, so it can't change once files are attached.
            disabled={attachments.uploads.length > 0}
            title={attachments.uploads.length > 0 ? "Remove the attached files to choose another college" : undefined}
            onChange={(event) => setTenantId(event.target.value)}
            className="w-full bg-transparent py-2.5 text-[13px] text-slate-800 outline-none disabled:opacity-70"
          >
            <option value="">Choose a college…</option>
            {colleges.map((college) => (
              <option key={college.id} value={college.id}>
                {college.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="border-b border-slate-100 px-4 py-2.5 text-[12.5px] text-slate-500">
          To <span className="font-medium text-slate-700">{recipientLabel}</span>
        </div>
      )}
      <input
        maxLength={200}
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        placeholder="Subject"
        aria-label="Subject"
        className="w-full border-b border-slate-100 px-4 py-2.5 text-[13px] text-slate-800 outline-none"
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} aria-label="Message" />
        <AttachmentTray attachments={attachments} />
      </div>
      <FormattingToolbar editor={editor} />
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void send()}
            disabled={!ready}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sky-600 px-4 text-[13px] font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" aria-hidden />
            {busy ? "Sending…" : attachments.uploading ? "Uploading…" : "Send"}
          </button>
          <AttachButton
            onFiles={attachments.add}
            disabled={needsCollege}
            disabledReason="Choose a college first"
          />
        </div>
        <button type="button" onClick={discard} className="text-[12.5px] text-slate-500 hover:text-slate-700">
          Discard
        </button>
      </div>
    </div>
  );
}
