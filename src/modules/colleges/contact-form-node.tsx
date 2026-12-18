"use client";

import { ClipboardList, Trash2 } from "lucide-react";
import {
  mergeAttributes,
  Node,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from "@tiptap/react";

import {
  CONTACT_FORM_TYPES,
  contactFormTypeBySlug,
} from "@/shared/validation/college-contact-message.validation";

/**
 * A contact form placed inside page content. It is saved in the page HTML as
 * <div data-contact-form="rti"></div>; the public site replaces that block with
 * the real form, whose messages go to the matching list under Contact Form.
 * Keep in sync with the other app's copy of this file.
 */
export const ContactFormNode = Node.create({
  name: "contactForm",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      formType: {
        default: "contact",
        parseHTML: (element) => contactFormTypeBySlug(element.getAttribute("data-contact-form"))?.slug ?? "contact",
        renderHTML: (attributes) => ({ "data-contact-form": attributes.formType }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-contact-form]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ContactFormBlock);
  },
});

function ContactFormBlock({ node, updateAttributes, deleteNode, selected, editor }: ReactNodeViewProps) {
  const type = contactFormTypeBySlug(node.attrs.formType as string) ?? CONTACT_FORM_TYPES[0];
  const editable = editor.isEditable;

  return (
    <NodeViewWrapper
      contentEditable={false}
      data-drag-handle
      className={`my-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed px-3 py-2.5 ${
        selected ? "border-sky-400 bg-sky-50" : "border-slate-300 bg-slate-50"
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-slate-500 shadow-sm">
        <ClipboardList className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-36 flex-1">
        <p className="text-[12.5px] font-semibold text-slate-800">Contact form: {type.label}</p>
        <p className="text-[11.5px] text-slate-500">
          Visitors fill this in on the page. Messages appear under Contact Form → {type.label}.
        </p>
      </div>
      {editable ? (
        <>
          <label className="shrink-0">
            <span className="sr-only">Form type</span>
            <select
              value={type.slug}
              onChange={(event) => updateAttributes({ formType: event.target.value })}
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-[12px] text-slate-700 outline-none focus:border-sky-400"
            >
              {CONTACT_FORM_TYPES.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={deleteNode}
            aria-label="Remove contact form"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </>
      ) : null}
    </NodeViewWrapper>
  );
}
