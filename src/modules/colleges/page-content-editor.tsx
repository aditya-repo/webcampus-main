"use client";

import { useEffect, useState, useRef, useSyncExternalStore, type ReactNode } from "react";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ClipboardList,
  Code,
  Columns2,
  Columns3,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Table as TableIcon,
  Trash2,
  Underline as UnderlineIcon,
  Rows3,
  Undo2,
  Users,
} from "lucide-react";

import { cn } from "@/lib/cn";
import type { CollegeMediaRecord } from "@/lib/api/college-media";

import { CONTACT_FORM_TYPES } from "@/shared/validation/college-contact-message.validation";
import { STAFF_TYPES } from "@/shared/validation/college-faculty.validation";

import { activeColumnCount, ColumnNode, ColumnsNode, removeColumns, setColumns } from "./columns-node";
import { ContactFormNode } from "./contact-form-node";
import { StaffListNode } from "./staff-list-node";
import { LinkDialog, MediaLibraryDialog } from "./editor-dialogs";

type PageContentEditorProps = {
  tenantId: string;
  initialHtml: string;
  onChange: (html: string) => void;
};

type LinkDraft = { url: string; newTab: boolean };

const HEADING_LEVELS = [1, 2, 3, 4] as const;

const COLUMN_OPTIONS = [
  { count: 2, label: "2 columns", Icon: Columns2 },
  { count: 3, label: "3 columns", Icon: Columns3 },
] as const;

export function normalizePageContent(html: string): string | null {
  const text = html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  const hasStructure = /<(table|img|hr|ul|ol|blockquote|pre|h[1-6])\b|data-contact-form=|data-staff-list=|data-columns=/i.test(html);
  return text.length === 0 && !hasStructure ? null : html;
}

export function PageContentEditor({ tenantId, initialHtml, onChange }: PageContentEditorProps) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [linkDraft, setLinkDraft] = useState<LinkDraft | null>(null);
  const [mediaKind, setMediaKind] = useState<"image" | "document" | null>(null);
  const [blockMenu, setBlockMenu] = useState<"form" | "staff" | "columns" | null>(null);

  const editorInstance = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [...HEADING_LEVELS] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { rel: "noopener noreferrer" },
        },
      }),
      Placeholder.configure({ placeholder: "Write this page…" }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight,
      Subscript,
      Superscript,
      TaskList,
      TaskItem.configure({ nested: true }),
      Image.configure({ allowBase64: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      ContactFormNode,
      StaffListNode,
      ColumnsNode,
      ColumnNode,
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "tiptap",
      },
    },
    onUpdate: ({ editor: current }) => onChangeRef.current(current.getHTML()),
  });
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const editor = hydrated ? editorInstance : null;

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const next = initialHtml || "";
    if (editor.getHTML() === next) return;
    editor.commands.setContent(next, { emitUpdate: false });
  }, [editor, initialHtml]);

  const inTable = editor?.isActive("table") ?? false;
  const columnCount = activeColumnCount(editor);

  return (
    <div className="page-editor overflow-hidden rounded-lg border border-slate-200">
      <div className="flex flex-col gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        <div className="flex flex-wrap items-center gap-0.5">
          <label className="mr-1">
            <span className="sr-only">Paragraph style</span>
            <select
              value={blockValue(editor)}
              disabled={!editor}
              onChange={(event) => editor && setBlock(editor, event.target.value)}
              className="h-7 rounded border border-slate-200 bg-white px-1.5 text-[11px] text-slate-700 outline-none"
            >
              <option value="paragraph">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
              <option value="h4">Heading 4</option>
            </select>
          </label>
          <ToolButton
            label="Paragraph"
            active={editor?.isActive("paragraph") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setParagraph().run()}
          >
            <Pilcrow className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Heading 1"
            active={editor?.isActive("heading", { level: 1 }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
          >
            <Heading1 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Heading 2"
            active={editor?.isActive("heading", { level: 2 }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Heading 3"
            active={editor?.isActive("heading", { level: 3 }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Heading 4"
            active={editor?.isActive("heading", { level: 4 }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()}
          >
            <Heading4 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <Divider />
          <ToolButton
            label="Bold"
            active={editor?.isActive("bold") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Italic"
            active={editor?.isActive("italic") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Underline"
            active={editor?.isActive("underline") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Strikethrough"
            active={editor?.isActive("strike") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Inline code"
            active={editor?.isActive("code") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleCode().run()}
          >
            <Code className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Highlight"
            active={editor?.isActive("highlight") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleHighlight().run()}
          >
            <Highlighter className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Subscript"
            active={editor?.isActive("subscript") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleSubscript().run()}
          >
            <SubscriptIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Superscript"
            active={editor?.isActive("superscript") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleSuperscript().run()}
          >
            <SuperscriptIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
        </div>

        <div className="flex flex-wrap items-center gap-0.5">
          <ToolButton
            label="Align left"
            active={editor?.isActive({ textAlign: "left" }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Align center"
            active={editor?.isActive({ textAlign: "center" }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Align right"
            active={editor?.isActive({ textAlign: "right" }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Justify"
            active={editor?.isActive({ textAlign: "justify" }) ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setTextAlign("justify").run()}
          >
            <AlignJustify className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <Divider />
          <ToolButton
            label="Bulleted list"
            active={editor?.isActive("bulletList") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Numbered list"
            active={editor?.isActive("orderedList") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Task list"
            active={editor?.isActive("taskList") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleTaskList().run()}
          >
            <ListChecks className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Quote"
            active={editor?.isActive("blockquote") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Code block"
            active={editor?.isActive("codeBlock") ?? false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            <SquareCode className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Divider"
            active={false}
            disabled={!editor}
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <Divider />
          <ToolButton
            label="Insert table"
            active={inTable}
            disabled={!editor}
            onClick={() =>
              editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          >
            <TableIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          {inTable && (
            <>
              <ToolButton
                label="Add row"
                active={false}
                disabled={!editor}
                onClick={() => editor?.chain().focus().addRowAfter().run()}
              >
                <span className="text-[10px] font-semibold">+R</span>
              </ToolButton>
              <ToolButton
                label="Add column"
                active={false}
                disabled={!editor}
                onClick={() => editor?.chain().focus().addColumnAfter().run()}
              >
                <span className="text-[10px] font-semibold">+C</span>
              </ToolButton>
              <ToolButton
                label="Delete row"
                active={false}
                disabled={!editor}
                onClick={() => editor?.chain().focus().deleteRow().run()}
              >
                <span className="text-[10px] font-semibold">-R</span>
              </ToolButton>
              <ToolButton
                label="Delete column"
                active={false}
                disabled={!editor}
                onClick={() => editor?.chain().focus().deleteColumn().run()}
              >
                <span className="text-[10px] font-semibold">-C</span>
              </ToolButton>
              <ToolButton
                label="Delete table"
                active={false}
                disabled={!editor}
                onClick={() => editor?.chain().focus().deleteTable().run()}
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
              </ToolButton>
            </>
          )}
          <ToolButton
            label="Image"
            active={editor?.isActive("image") ?? false}
            disabled={!editor}
            onClick={() => setMediaKind("image")}
          >
            <ImageIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Document"
            active={false}
            disabled={!editor}
            onClick={() => setMediaKind("document")}
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <span className="relative">
            <ToolButton
              label="Contact form"
              active={blockMenu === "form" || (editor?.isActive("contactForm") ?? false)}
              disabled={!editor}
              onClick={() => setBlockMenu((open) => (open === "form" ? null : "form"))}
            >
              <ClipboardList className="h-3.5 w-3.5" strokeWidth={2} />
            </ToolButton>
            {blockMenu === "form" && editor ? (
              <>
                <button
                  type="button"
                  aria-label="Close"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setBlockMenu(null)}
                />
                <div
                  role="menu"
                  className="absolute top-8 left-0 z-50 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                  onKeyDown={(event) => event.key === "Escape" && setBlockMenu(null)}
                >
                  <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                    Insert contact form
                  </p>
                  {CONTACT_FORM_TYPES.map((type) => (
                    <button
                      key={type.slug}
                      type="button"
                      role="menuitem"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        editor.chain().focus().insertContent({ type: "contactForm", attrs: { formType: type.slug } }).run();
                        setBlockMenu(null);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-[12.5px] text-slate-700 hover:bg-slate-50"
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </span>
          <span className="relative">
            <ToolButton
              label="Staff list"
              active={blockMenu === "staff" || (editor?.isActive("staffList") ?? false)}
              disabled={!editor}
              onClick={() => setBlockMenu((open) => (open === "staff" ? null : "staff"))}
            >
              <Users className="h-3.5 w-3.5" strokeWidth={2} />
            </ToolButton>
            {blockMenu === "staff" && editor ? (
              <>
                <button
                  type="button"
                  aria-label="Close"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setBlockMenu(null)}
                />
                <div
                  role="menu"
                  className="absolute top-8 left-0 z-50 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                  onKeyDown={(event) => event.key === "Escape" && setBlockMenu(null)}
                >
                  <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                    Insert staff list
                  </p>
                  {STAFF_TYPES.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      role="menuitem"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        editor.chain().focus().insertContent({ type: "staffList", attrs: { staffType: type.value } }).run();
                        setBlockMenu(null);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-[12.5px] text-slate-700 hover:bg-slate-50"
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </span>
          <span className="relative">
            <ToolButton
              label="Columns"
              active={blockMenu === "columns" || columnCount !== null}
              disabled={!editor}
              onClick={() => setBlockMenu((open) => (open === "columns" ? null : "columns"))}
            >
              {columnCount === 3 ? (
                <Columns3 className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Columns2 className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </ToolButton>
            {blockMenu === "columns" && editor ? (
              <>
                <button
                  type="button"
                  aria-label="Close"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setBlockMenu(null)}
                />
                <div
                  role="menu"
                  className="absolute top-8 left-0 z-50 w-60 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                  onKeyDown={(event) => event.key === "Escape" && setBlockMenu(null)}
                >
                  <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                    {columnCount ? "Column layout" : "Insert columns"}
                  </p>
                  {COLUMN_OPTIONS.map((option) => (
                    <button
                      key={option.count}
                      type="button"
                      role="menuitem"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setColumns(editor, option.count);
                        setBlockMenu(null);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12.5px] text-slate-700 hover:bg-slate-50",
                        columnCount === option.count && "font-semibold text-slate-900",
                      )}
                    >
                      <option.Icon className="h-3.5 w-3.5 text-slate-500" strokeWidth={2} aria-hidden />
                      {option.label}
                    </button>
                  ))}
                  {columnCount ? (
                    <button
                      type="button"
                      role="menuitem"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        removeColumns(editor);
                        setBlockMenu(null);
                      }}
                      className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-1.5 text-left text-[12.5px] text-slate-700 hover:bg-slate-50"
                    >
                      <Rows3 className="h-3.5 w-3.5 text-slate-500" strokeWidth={2} aria-hidden />
                      Remove columns (keep content)
                    </button>
                  ) : (
                    <p className="px-3 pt-1 pb-1.5 text-[11px] leading-snug text-slate-400">
                      Side by side on desktop, stacked on phones.
                    </p>
                  )}
                </div>
              </>
            ) : null}
          </span>
          <ToolButton
            label="Link"
            active={editor?.isActive("link") ?? false}
            disabled={!editor}
            onClick={() => editor && openLink(editor, setLinkDraft)}
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <Divider />
          <ToolButton
            label="Undo"
            active={false}
            disabled={!editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
          <ToolButton
            label="Redo"
            active={false}
            disabled={!editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-3.5 w-3.5" strokeWidth={2} />
          </ToolButton>
        </div>
      </div>
      <EditorContent editor={editor} />
      {linkDraft && editor && (
        <LinkDialog
          initialUrl={linkDraft.url}
          initialNewTab={linkDraft.newTab}
          onClose={() => setLinkDraft(null)}
          onApply={(url, newTab) => {
            applyLink(editor, url, newTab);
            setLinkDraft(null);
          }}
          onRemove={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            setLinkDraft(null);
          }}
        />
      )}
      {mediaKind && editor && (
        <MediaLibraryDialog
          tenantId={tenantId}
          kind={mediaKind}
          onClose={() => setMediaKind(null)}
          onInsert={(file, alt) => {
            insertMedia(editor, mediaKind, file, alt);
            setMediaKind(null);
          }}
        />
      )}
    </div>
  );
}

function blockValue(editor: Editor | null) {
  if (!editor) return "paragraph";
  for (const level of HEADING_LEVELS) {
    if (editor.isActive("heading", { level })) return `h${level}`;
  }
  return "paragraph";
}

function setBlock(editor: Editor, value: string) {
  if (value === "paragraph") {
    editor.chain().focus().setParagraph().run();
    return;
  }
  const level = Number(value.slice(1)) as (typeof HEADING_LEVELS)[number];
  editor.chain().focus().setHeading({ level }).run();
}

function openLink(editor: Editor, open: (draft: LinkDraft) => void) {
  const attributes = editor.getAttributes("link");
  open({
    url: typeof attributes.href === "string" ? attributes.href : "",
    newTab: attributes.target === "_blank",
  });
}

function applyLink(editor: Editor, url: string, newTab: boolean) {
  if (!url) {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  editor
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({
      href: url,
      target: newTab ? "_blank" : null,
      rel: newTab ? "noopener noreferrer" : null,
    })
    .run();
}

function insertMedia(
  editor: Editor,
  kind: "image" | "document",
  file: CollegeMediaRecord,
  alt: string,
) {
  if (kind === "image") {
    editor.chain().focus().setImage({ src: file.url, alt: alt || file.fileName }).run();
    return;
  }
  editor
    .chain()
    .focus()
    .insertContent({
      type: "text",
      text: file.fileName,
      marks: [
        {
          type: "link",
          attrs: { href: file.url, target: "_blank", rel: "noopener noreferrer" },
        },
      ],
    })
    .insertContent(" ")
    .run();
}

function Divider() {
  return <span className="mx-1 h-4 w-px bg-slate-200" />;
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "flex h-7 min-w-7 items-center justify-center rounded px-1 text-slate-600 hover:bg-white disabled:opacity-40",
        active && "bg-white text-slate-900 shadow-sm",
      )}
    >
      {children}
    </button>
  );
}
