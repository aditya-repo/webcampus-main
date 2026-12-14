"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  File as FileIcon,
  FileImage,
  FileVideo,
  Italic,
  Link2,
  List,
  ListOrdered,
  Paperclip,
  Quote,
  RemoveFormatting,
  Strikethrough,
  Underline,
  X,
} from "lucide-react";

import { cn } from "@/lib/cn";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_MAX_BYTES,
  ATTACHMENTS_PER_MESSAGE,
  attachmentKind,
  attachmentType,
  formatFileSize,
} from "@/shared/message-attachments";

/** The formatting editor and file attachments used by Compose and Reply. */

// —— Editor ——

export function useMessageEditor(placeholder: string, onSubmitShortcut?: () => void) {
  const submitRef = useRef(onSubmitShortcut);
  useEffect(() => {
    submitRef.current = onSubmitShortcut;
  }, [onSubmitShortcut]);
  return useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto"], defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: {
      attributes: {
        class:
          "min-h-[140px] max-h-[360px] overflow-y-auto px-4 py-3 text-[13.5px] leading-relaxed text-slate-800 outline-none [&_a]:text-sky-700 [&_a]:underline [&_blockquote]:border-l-[3px] [&_blockquote]:border-slate-300 [&_blockquote]:pl-3 [&_blockquote]:text-slate-600 [&_ol]:list-decimal [&_ol]:pl-6 [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-slate-400 [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] [&_ul]:list-disc [&_ul]:pl-6",
      },
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && submitRef.current) {
          submitRef.current();
          return true;
        }
        return false;
      },
    },
  });
}

/** The editor's content to send, or undefined when it is empty. */
export function editorContent(editor: Editor | null): JSONContent | undefined {
  if (!editor || editor.isEmpty) return undefined;
  return editor.getJSON();
}

function ToolbarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        active && "bg-slate-200/80 text-slate-900",
      )}
    >
      {children}
    </button>
  );
}

export function FormattingToolbar({ editor, children }: { editor: Editor | null; children?: React.ReactNode }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            bold: current.isActive("bold"),
            italic: current.isActive("italic"),
            underline: current.isActive("underline"),
            strike: current.isActive("strike"),
            bullet: current.isActive("bulletList"),
            ordered: current.isActive("orderedList"),
            quote: current.isActive("blockquote"),
            link: current.isActive("link"),
          }
        : null,
  });
  if (!editor || !state) return <div className="h-9 border-t border-slate-100" />;
  const chain = () => editor.chain().focus();

  function applyLink(event: React.FormEvent) {
    event.preventDefault();
    const value = href.trim();
    if (!value) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: /^(https?:|mailto:)/i.test(value) ? value : `https://${value}` }).run();
    setLinkOpen(false);
  }

  return (
    <div className="border-t border-slate-100">
      {linkOpen ? (
        <form onSubmit={applyLink} className="flex items-center gap-2 border-b border-slate-100 px-3 py-1.5">
          <Link2 className="h-3.5 w-3.5 text-slate-400" aria-hidden />
          <input
            autoFocus
            value={href}
            onChange={(event) => setHref(event.target.value)}
            placeholder="Paste or type a link, e.g. https://example.com"
            aria-label="Link address"
            className="h-7 flex-1 text-[12.5px] outline-none"
          />
          <button type="submit" className="rounded-md bg-slate-900 px-2.5 py-1 text-[12px] font-medium text-white">
            {href.trim() ? "Apply" : "Remove link"}
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="text-[12px] text-slate-500">
            Cancel
          </button>
        </form>
      ) : null}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1">
        {children}
        <ToolbarButton label="Bold (Ctrl+B)" active={state.bold} onClick={() => chain().toggleBold().run()}>
          <Bold className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Italic (Ctrl+I)" active={state.italic} onClick={() => chain().toggleItalic().run()}>
          <Italic className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Underline (Ctrl+U)" active={state.underline} onClick={() => chain().toggleUnderline().run()}>
          <Underline className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Strikethrough" active={state.strike} onClick={() => chain().toggleStrike().run()}>
          <Strikethrough className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden />
        <ToolbarButton label="Bulleted list" active={state.bullet} onClick={() => chain().toggleBulletList().run()}>
          <List className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Numbered list" active={state.ordered} onClick={() => chain().toggleOrderedList().run()}>
          <ListOrdered className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Quote" active={state.quote} onClick={() => chain().toggleBlockquote().run()}>
          <Quote className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          active={state.link}
          onClick={() => {
            setHref((editor.getAttributes("link").href as string | undefined) ?? "");
            setLinkOpen((open) => !open);
          }}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()}>
          <RemoveFormatting className="h-3.5 w-3.5" aria-hidden />
        </ToolbarButton>
      </div>
    </div>
  );
}

// —— Attachments ——

type Upload = {
  key: string;
  name: string;
  size: number;
  contentType: string;
  progress: number;
  status: "uploading" | "done" | "error";
  id?: string;
  error?: string;
  xhr?: XMLHttpRequest;
};

function readError(xhr: XMLHttpRequest) {
  try {
    const payload = JSON.parse(xhr.responseText) as { error?: string };
    if (payload.error) return payload.error;
  } catch {
    // Not JSON: the request was refused before reaching the app (for example, too large for the server).
  }
  if (xhr.status === 413) return "This file is too large for the server.";
  return xhr.status ? `Upload failed (${xhr.status}).` : "Upload failed. Check your connection.";
}

/**
 * Uploads each file on its own request so its progress can be shown.
 * `fields` are sent with every file (the control plane sends the college).
 */
export function useAttachments(uploadUrl: string, fields?: Record<string, string>) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  // Mirrors `uploads` for the event handlers below, which must not start uploads inside a state update.
  const uploadsRef = useRef<Upload[]>([]);
  const fieldsRef = useRef(fields);
  useEffect(() => {
    fieldsRef.current = fields;
  }, [fields]);
  useEffect(() => {
    uploadsRef.current = uploads;
  }, [uploads]);

  const update = useCallback((key: string, changes: Partial<Upload>) => {
    setUploads((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  }, []);

  const start = useCallback(
    (key: string, file: File) => {
      const xhr = new XMLHttpRequest();
      const form = new FormData();
      for (const [name, value] of Object.entries(fieldsRef.current ?? {})) form.append(name, value);
      form.append("file", file);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) update(key, { progress: Math.min(99, Math.round((event.loaded / event.total) * 100)) });
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const created = JSON.parse(xhr.responseText) as { id: string };
          update(key, { status: "done", progress: 100, id: created.id, xhr: undefined });
        } else {
          update(key, { status: "error", error: readError(xhr), xhr: undefined });
        }
      };
      xhr.onerror = () => update(key, { status: "error", error: readError(xhr), xhr: undefined });
      xhr.open("POST", uploadUrl);
      xhr.setRequestHeader("Accept", "application/json");
      xhr.send(form);
      return xhr;
    },
    [uploadUrl, update],
  );

  const add = useCallback(
    (files: FileList | File[]) => {
      let room = ATTACHMENTS_PER_MESSAGE - uploadsRef.current.filter((item) => item.status !== "error").length;
      const added: Upload[] = [];
      for (const file of Array.from(files)) {
        const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const type = attachmentType(file.name);
        const base = { key, name: file.name, size: file.size, contentType: type?.contentType ?? "", progress: 0 };
        if (room <= 0) {
          added.push({ ...base, status: "error", error: `Up to ${ATTACHMENTS_PER_MESSAGE} files per message.` });
        } else if (!type) {
          added.push({ ...base, status: "error", error: "This file type can't be sent." });
        } else if (file.size > ATTACHMENT_MAX_BYTES) {
          added.push({ ...base, status: "error", error: `Larger than ${formatFileSize(ATTACHMENT_MAX_BYTES)}.` });
        } else {
          room -= 1;
          added.push({ ...base, status: "uploading", xhr: start(key, file) });
        }
      }
      uploadsRef.current = [...uploadsRef.current, ...added];
      setUploads((current) => [...current, ...added]);
    },
    [start],
  );

  const deleteUploaded = useCallback(
    (item: Upload) => {
      item.xhr?.abort();
      if (item.id) void fetch(`${uploadUrl}/${encodeURIComponent(item.id)}`, { method: "DELETE" }).catch(() => undefined);
    },
    [uploadUrl],
  );

  const remove = useCallback(
    (item: Upload) => {
      deleteUploaded(item);
      setUploads((current) => current.filter((entry) => entry.key !== item.key));
    },
    [deleteUploaded],
  );

  /** After sending: forget the files without deleting them (they now belong to the message). */
  const clear = useCallback(() => {
    uploadsRef.current = [];
    setUploads([]);
  }, []);

  /** On discard: delete what was uploaded. */
  const discard = useCallback(() => {
    uploadsRef.current.forEach(deleteUploaded);
    uploadsRef.current = [];
    setUploads([]);
  }, [deleteUploaded]);

  return {
    uploads,
    add,
    remove,
    clear,
    discard,
    ids: uploads.filter((item) => item.status === "done" && item.id).map((item) => item.id as string),
    uploading: uploads.some((item) => item.status === "uploading"),
    failed: uploads.some((item) => item.status === "error"),
  };
}

export function AttachButton({
  onFiles,
  disabled,
  disabledReason,
}: {
  onFiles: (files: FileList) => void;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={disabled && disabledReason ? disabledReason : "Attach photos, documents or videos"}
        aria-label="Attach files"
        onClick={() => input.current?.click()}
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
      >
        <Paperclip className="h-4 w-4" aria-hidden />
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ATTACHMENT_ACCEPT}
        className="hidden"
        onChange={(event) => {
          if (event.target.files?.length) onFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </>
  );
}

function UploadIcon({ contentType }: { contentType: string }) {
  const kind = attachmentKind(contentType);
  const Icon = kind === "image" ? FileImage : kind === "video" ? FileVideo : FileIcon;
  return <Icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />;
}

/** One row per file: name, size, a progress bar with its percentage, and remove. */
export function AttachmentTray({ attachments }: { attachments: ReturnType<typeof useAttachments> }) {
  if (attachments.uploads.length === 0) return null;
  return (
    <ul className="grid gap-1.5 border-t border-slate-100 px-3 py-2 sm:grid-cols-2" aria-label="Attachments">
      {attachments.uploads.map((item) => (
        <li
          key={item.key}
          className={cn(
            "rounded-lg border px-2.5 py-1.5",
            item.status === "error" ? "border-red-200 bg-red-50/60" : "border-slate-200 bg-slate-50",
          )}
        >
          <div className="flex items-center gap-2">
            <UploadIcon contentType={item.contentType} />
            <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-slate-800" title={item.name}>
              {item.name}
            </span>
            <span className="shrink-0 text-[11.5px] text-slate-500 tabular-nums">
              {item.status === "uploading" ? `${item.progress}%` : formatFileSize(item.size)}
            </span>
            <button
              type="button"
              onClick={() => attachments.remove(item)}
              aria-label={item.status === "uploading" ? `Cancel upload of ${item.name}` : `Remove ${item.name}`}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
          {item.status === "uploading" ? (
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label={`Uploading ${item.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={item.progress}
            >
              <div className="h-full rounded-full bg-sky-600 transition-[width] duration-200" style={{ width: `${item.progress}%` }} />
            </div>
          ) : null}
          {item.status === "error" ? <p className="mt-1 text-[11.5px] text-red-700">{item.error}</p> : null}
        </li>
      ))}
    </ul>
  );
}
