import { mergeAttributes, Node, type Editor } from "@tiptap/react";

type PMNode = Editor["state"]["doc"];

/**
 * A row of 2 or 3 columns placed inside page content. Saved as
 * <div data-columns="2"><div data-column>…</div><div data-column>…</div></div>;
 * the public site lays the columns side by side on desktop and stacks them on phones.
 * Keep in sync with the other app's copy of this file.
 */

export const COLUMN_COUNTS = [2, 3] as const;
export type ColumnCount = (typeof COLUMN_COUNTS)[number];

/**
 * What a column may hold: anything a page may, except another column row.
 * The public page renders contact forms and staff lists inside columns too.
 */
const COLUMN_CONTENT =
  "(paragraph|heading|bulletList|orderedList|taskList|blockquote|codeBlock|horizontalRule|image|table|contactForm|staffList)+";

/** An empty paragraph, such as the one a new column starts with. */
function isBlank(block: PMNode) {
  return block.type.name === "paragraph" && block.content.size === 0;
}

function toCount(value: unknown): ColumnCount {
  return Number(value) === 3 ? 3 : 2;
}

export const ColumnNode = Node.create({
  name: "column",
  content: COLUMN_CONTENT,
  isolating: true,
  defining: true,

  parseHTML() {
    return [{ tag: "div[data-column]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-column": "" }), 0];
  },
});

export const ColumnsNode = Node.create({
  name: "columns",
  group: "block",
  content: "column{2,3}",
  isolating: true,
  defining: true,

  addAttributes() {
    return {
      count: {
        default: 2,
        parseHTML: (element) => toCount(element.getAttribute("data-columns")),
        renderHTML: (attributes) => ({ "data-columns": String(toCount(attributes.count)) }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-columns]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes), 0];
  },
});

/** The column row the cursor is in, with its position, or null. */
export function findColumns(editor: Editor): { node: PMNode; pos: number } | null {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === "columns") return { node, pos: $from.before(depth) };
  }
  return null;
}

export function activeColumnCount(editor: Editor | null): ColumnCount | null {
  if (!editor) return null;
  const found = findColumns(editor);
  return found ? toCount(found.node.attrs.count) : null;
}

/**
 * Inserts a row of `count` empty columns at the cursor, or, inside a row, changes it
 * to `count` columns. Going from 3 to 2 moves the last column's content into the second.
 */
export function setColumns(editor: Editor, count: ColumnCount) {
  const found = findColumns(editor);
  if (!found) {
    const emptyColumn = { type: "column", content: [{ type: "paragraph" }] };
    editor
      .chain()
      .focus()
      .insertContent({ type: "columns", attrs: { count }, content: Array.from({ length: count }, () => emptyColumn) })
      .run();
    // The cursor ends up after the new row: move it into the row's first column.
    const cursor = editor.state.selection.from;
    let rowPos = -1;
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === "columns" && pos + node.nodeSize <= cursor) rowPos = pos;
      return node.type.name !== "columns";
    });
    if (rowPos >= 0) editor.chain().focus().setTextSelection(rowPos + 3).run();
    return;
  }

  const { node, pos } = found;
  if (toCount(node.attrs.count) === count && node.childCount === count) return;

  const { schema } = editor.state;
  const columns: PMNode[] = [];
  node.forEach((child) => columns.push(child));

  let next: PMNode[];
  if (columns.length > count) {
    const kept = columns.slice(0, count);
    const extra = columns.slice(count).flatMap((column) => {
      const blocks: PMNode[] = [];
      column.forEach((block) => {
        if (!isBlank(block)) blocks.push(block);
      });
      return blocks;
    });
    if (extra.length > 0) {
      const last = kept[count - 1];
      const lastBlocks: PMNode[] = [];
      last.forEach((block) => lastBlocks.push(block));
      const merged = [...lastBlocks.filter((block) => !isBlank(block)), ...extra];
      kept[count - 1] = schema.nodes.column.create(last.attrs, merged);
    }
    next = kept;
  } else {
    next = [...columns];
    while (next.length < count) {
      next.push(schema.nodes.column.create(null, schema.nodes.paragraph.create()));
    }
  }

  const replacement = schema.nodes.columns.create({ ...node.attrs, count }, next);
  editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.replaceWith(pos, pos + node.nodeSize, replacement);
      return true;
    })
    // Keep the cursor in the row (start of its first column), so the menu still offers its options.
    .setTextSelection(pos + 3)
    .run();
}

/** Replaces the column row at the cursor with its content, one column after another. */
export function removeColumns(editor: Editor) {
  const found = findColumns(editor);
  if (!found) return;
  const { node, pos } = found;
  const blocks: PMNode[] = [];
  node.forEach((column) =>
    column.forEach((block) => {
      if (!isBlank(block)) blocks.push(block);
    }),
  );
  if (blocks.length === 0) blocks.push(editor.state.schema.nodes.paragraph.create());
  editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.replaceWith(pos, pos + node.nodeSize, blocks);
      return true;
    })
    .run();
}
