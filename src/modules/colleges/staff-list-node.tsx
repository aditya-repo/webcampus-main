"use client";

import { Trash2, Users } from "lucide-react";
import {
  mergeAttributes,
  Node,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from "@tiptap/react";

import { STAFF_TYPES, staffTypeLabel } from "@/shared/validation/college-faculty.validation";

/**
 * A staff list placed inside page content. Saved as <div data-staff-list="teaching"></div>;
 * the public site shows the published members of that list from the Faculty directory.
 * Keep in sync with the other app's copy of this file.
 */
export const StaffListNode = Node.create({
  name: "staffList",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      staffType: {
        default: "teaching",
        parseHTML: (element) =>
          element.getAttribute("data-staff-list") === "non-teaching" ? "non-teaching" : "teaching",
        renderHTML: (attributes) => ({ "data-staff-list": attributes.staffType }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-staff-list]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(StaffListBlock);
  },
});

function StaffListBlock({ node, updateAttributes, deleteNode, selected, editor }: ReactNodeViewProps) {
  const value = node.attrs.staffType === "non-teaching" ? "non-teaching" : "teaching";
  const label = staffTypeLabel(value);

  return (
    <NodeViewWrapper
      contentEditable={false}
      data-drag-handle
      className={`my-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed px-3 py-2.5 ${
        selected ? "border-sky-400 bg-sky-50" : "border-slate-300 bg-slate-50"
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-slate-500 shadow-sm">
        <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-36 flex-1">
        <p className="text-[12.5px] font-semibold text-slate-800">Staff list: {label}</p>
        <p className="text-[11.5px] text-slate-500">
          Shows the {label.toLowerCase()} marked “Show on website” in the Faculty directory.
        </p>
      </div>
      {editor.isEditable ? (
        <>
          <label className="shrink-0">
            <span className="sr-only">Staff list</span>
            <select
              value={value}
              onChange={(event) => updateAttributes({ staffType: event.target.value })}
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-[12px] text-slate-700 outline-none focus:border-sky-400"
            >
              {STAFF_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={deleteNode}
            aria-label="Remove staff list"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </>
      ) : null}
    </NodeViewWrapper>
  );
}
