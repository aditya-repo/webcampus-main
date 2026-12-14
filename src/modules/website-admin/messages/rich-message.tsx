import type { ReactNode } from "react";

import { parseMessageDoc, safeHref, type RichMark, type RichNode } from "@/shared/message-content";

/** Draws a checked message document as React elements; plain text when there is none. */

function withMarks(text: ReactNode, marks: RichMark[] | undefined, key: string): ReactNode {
  return (marks ?? []).reduce<ReactNode>((child, mark, index) => {
    const k = `${key}-${index}`;
    switch (mark.type) {
      case "bold":
        return <strong key={k}>{child}</strong>;
      case "italic":
        return <em key={k}>{child}</em>;
      case "underline":
        return <u key={k}>{child}</u>;
      case "strike":
        return <s key={k}>{child}</s>;
      case "code":
        return (
          <code key={k} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">
            {child}
          </code>
        );
      case "link": {
        const href = safeHref(mark.attrs.href);
        return href ? (
          <a key={k} href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-sky-700 underline underline-offset-2">
            {child}
          </a>
        ) : (
          child
        );
      }
      default:
        return child;
    }
  }, text);
}

function render(nodes: RichNode[] | undefined, key: string): ReactNode[] {
  return (nodes ?? []).map((node, index) => {
    const k = `${key}.${index}`;
    switch (node.type) {
      case "text":
        return withMarks(node.text, node.marks, k);
      case "hardBreak":
        return <br key={k} />;
      case "paragraph":
        return (
          <p key={k} className="min-h-[1.2em]">
            {render(node.content, k)}
          </p>
        );
      case "blockquote":
        return (
          <blockquote key={k} className="border-l-[3px] border-slate-300 pl-3 text-slate-600">
            {render(node.content, k)}
          </blockquote>
        );
      case "bulletList":
        return (
          <ul key={k} className="list-disc space-y-0.5 pl-6">
            {render(node.content, k)}
          </ul>
        );
      case "orderedList":
        return (
          <ol key={k} className="list-decimal space-y-0.5 pl-6">
            {render(node.content, k)}
          </ol>
        );
      case "listItem":
        return <li key={k}>{render(node.content, k)}</li>;
      default:
        return null;
    }
  });
}

export function RichMessage({ content, body }: { content: unknown; body: string }) {
  const doc = content ? parseMessageDoc(content) : null;
  if (!doc) {
    return body ? <p className="whitespace-pre-wrap">{body}</p> : null;
  }
  return <div className="space-y-2">{render(doc.content, "m")}</div>;
}
