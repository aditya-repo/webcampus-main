/**
 * Formatted messages are TipTap documents. Only this small set of nodes and
 * marks is accepted, and they are drawn as React elements (never raw HTML),
 * so a message cannot carry scripts or styles. Copied to the college app.
 */

export type RichMark =
  | { type: "bold" | "italic" | "underline" | "strike" | "code" }
  | { type: "link"; attrs: { href: string } };

export type RichNode =
  | { type: "text"; text: string; marks?: RichMark[] }
  | { type: "hardBreak" }
  | { type: "paragraph" | "blockquote" | "bulletList" | "orderedList" | "listItem"; content?: RichNode[] };

export type RichDoc = { type: "doc"; content: RichNode[] };

const BLOCKS = new Set(["paragraph", "blockquote", "bulletList", "orderedList", "listItem"]);
const SIMPLE_MARKS = new Set(["bold", "italic", "underline", "strike", "code"]);
const MAX_NODES = 3000;
const MAX_DEPTH = 12;
const MAX_TEXT = 20_000;

/** Only web and email links. */
export function safeHref(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2000) return null;
  const href = value.trim();
  try {
    const url = new URL(href);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Returns a clean copy of the document, or null if it holds anything not allowed. */
export function parseMessageDoc(value: unknown): RichDoc | null {
  let nodes = 0;
  let textLength = 0;

  function marksOf(raw: unknown): RichMark[] | undefined | false {
    if (raw === undefined) return undefined;
    if (!Array.isArray(raw) || raw.length > 6) return false;
    const marks: RichMark[] = [];
    for (const mark of raw) {
      if (!mark || typeof mark !== "object") return false;
      const type = (mark as { type?: unknown }).type;
      if (typeof type === "string" && SIMPLE_MARKS.has(type)) {
        marks.push({ type: type as "bold" });
      } else if (type === "link") {
        const href = safeHref((mark as { attrs?: { href?: unknown } }).attrs?.href);
        if (!href) return false;
        marks.push({ type: "link", attrs: { href } });
      } else {
        return false;
      }
    }
    return marks;
  }

  function nodeOf(raw: unknown, depth: number): RichNode | null {
    nodes += 1;
    if (nodes > MAX_NODES || depth > MAX_DEPTH || !raw || typeof raw !== "object") return null;
    const node = raw as { type?: unknown; text?: unknown; marks?: unknown; content?: unknown };
    if (node.type === "text") {
      if (typeof node.text !== "string" || node.text.length === 0) return null;
      textLength += node.text.length;
      if (textLength > MAX_TEXT) return null;
      const marks = marksOf(node.marks);
      if (marks === false) return null;
      return marks?.length ? { type: "text", text: node.text, marks } : { type: "text", text: node.text };
    }
    if (node.type === "hardBreak") return { type: "hardBreak" };
    if (typeof node.type !== "string" || !BLOCKS.has(node.type)) return null;
    if (node.content === undefined) return { type: node.type as "paragraph" };
    if (!Array.isArray(node.content)) return null;
    const content: RichNode[] = [];
    for (const child of node.content) {
      const clean = nodeOf(child, depth + 1);
      if (!clean) return null;
      content.push(clean);
    }
    return { type: node.type as "paragraph", content };
  }

  if (!value || typeof value !== "object" || (value as { type?: unknown }).type !== "doc") return null;
  const content = (value as { content?: unknown }).content;
  if (!Array.isArray(content)) return null;
  const blocks: RichNode[] = [];
  for (const child of content) {
    const clean = nodeOf(child, 1);
    if (!clean) return null;
    blocks.push(clean);
  }
  return { type: "doc", content: blocks };
}

/** Plain text of a document, for previews, search and older readers. */
export function messageDocToText(doc: RichDoc): string {
  const lines: string[] = [];
  function inline(nodes: RichNode[] | undefined): string {
    return (nodes ?? [])
      .map((node) => (node.type === "text" ? node.text : node.type === "hardBreak" ? "\n" : inline("content" in node ? node.content : undefined)))
      .join("");
  }
  function block(node: RichNode, prefix: string) {
    if (node.type === "bulletList" || node.type === "orderedList") {
      (node.content ?? []).forEach((item, index) =>
        block(item, `${prefix}${node.type === "orderedList" ? `${index + 1}. ` : "• "}`),
      );
      return;
    }
    if (node.type === "listItem" || node.type === "blockquote") {
      (node.content ?? []).forEach((child, index) => block(child, index === 0 ? prefix : prefix.replace(/./g, " ")));
      return;
    }
    if (node.type === "paragraph") lines.push(prefix + inline(node.content));
  }
  doc.content.forEach((node) => block(node, ""));
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
