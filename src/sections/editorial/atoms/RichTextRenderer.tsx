import Image from "next/image";
import type { ReactNode } from "react";
import { isSafeRichTextHref } from "@/core/security/richText";
import {
  parseRichTextDocument,
  type RichTextBlockNode,
  type RichTextInlineNode,
  type RichTextMark,
} from "@/modules/editorial/domain/value-objects/RichTextJson";

interface RichTextRendererProps {
  readonly content: unknown;
  readonly className?: string;
}

function buildNodeKey(prefix: string, seed: string, position: number): string {
  return `${prefix}-${seed.slice(0, 24)}-${position}`;
}

function applyMarks(
  text: string,
  marks: readonly RichTextMark[] | undefined,
  keyPrefix: string,
): ReactNode {
  if (!marks || marks.length === 0) {
    return text;
  }

  return marks.reduce<ReactNode>((acc, mark, index) => {
    const key = `${keyPrefix}-m-${index}`;
    if (mark.type === "bold") {
      return (
        <strong key={key} className="font-semibold text-slate-950">
          {acc}
        </strong>
      );
    }
    if (mark.type === "italic") {
      return (
        <em key={key} className="italic">
          {acc}
        </em>
      );
    }
    if (mark.type === "link" && isSafeRichTextHref(mark.attrs.href)) {
      const isExternal = mark.attrs.href.startsWith("https://");
      return (
        <a
          key={key}
          href={mark.attrs.href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer nofollow" : undefined}
          className="font-medium text-ltmnu-800 underline decoration-ltmnu-800/40 underline-offset-2 hover:text-ltmnu-950"
        >
          {acc}
        </a>
      );
    }
    return acc;
  }, text);
}

function renderInlineNodes(
  nodes: readonly RichTextInlineNode[] | undefined,
  keyPrefix: string,
): ReactNode {
  if (!nodes || nodes.length === 0) {
    return null;
  }

  let position = 0;
  return nodes.map((node) => {
    position += 1;
    const nodeKey = buildNodeKey(`${keyPrefix}-t`, node.text, position);
    return (
      <span key={nodeKey}>{applyMarks(node.text, node.marks, nodeKey)}</span>
    );
  });
}

function renderBlockNode(node: RichTextBlockNode, key: string): ReactNode {
  switch (node.type) {
    case "paragraph":
      return (
        <p
          key={key}
          className="text-pretty text-[15.5px] leading-[1.82] font-normal text-slate-700"
        >
          {renderInlineNodes(node.content, key)}
        </p>
      );

    case "heading": {
      const level = node.attrs?.level ?? 2;
      const children = renderInlineNodes(node.content, key);
      if (level === 1) {
        return (
          <h1
            key={key}
            className="font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            {children}
          </h1>
        );
      }
      if (level === 2) {
        return (
          <h2
            key={key}
            className="border-b border-slate-100 pt-3 pb-1.5 font-serif text-xl font-bold tracking-tight text-slate-950"
          >
            {children}
          </h2>
        );
      }
      if (level === 3) {
        return (
          <h3
            key={key}
            className="pt-2 text-lg font-bold tracking-tight text-slate-900"
          >
            {children}
          </h3>
        );
      }
      return (
        <h4 key={key} className="text-base font-semibold text-slate-900">
          {children}
        </h4>
      );
    }

    case "image": {
      if (!isSafeRichTextHref(node.attrs.src)) {
        return null;
      }
      return (
        <figure key={key} className="my-5 space-y-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
            <Image
              src={node.attrs.src}
              alt={node.attrs.alt ?? "Ilustrasi publikasi LTMNU"}
              fill
              unoptimized
              className="object-cover object-center"
            />
          </div>
          {node.attrs.alt ? (
            <figcaption className="text-center text-xs text-slate-500">
              {node.attrs.alt}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "bulletList": {
      let itemPos = 0;
      return (
        <ul
          key={key}
          className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base"
        >
          {node.content?.map((item) => {
            itemPos += 1;
            const itemKey = buildNodeKey(`${key}-li`, item.type, itemPos);
            return (
              <li key={itemKey}>
                {item.content?.map((child, childIdx) =>
                  renderBlockNode(child, `${itemKey}-${childIdx}`),
                )}
              </li>
            );
          })}
        </ul>
      );
    }

    case "orderedList": {
      let itemPos = 0;
      return (
        <ol
          key={key}
          className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base"
        >
          {node.content?.map((item) => {
            itemPos += 1;
            const itemKey = buildNodeKey(`${key}-oli`, item.type, itemPos);
            return (
              <li key={itemKey}>
                {item.content?.map((child, childIdx) =>
                  renderBlockNode(child, `${itemKey}-${childIdx}`),
                )}
              </li>
            );
          })}
        </ol>
      );
    }

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-l-4 border-ltmnu-800 bg-ltmnu-50/60 py-2 pl-4 pr-3 italic text-slate-700"
        >
          {node.content?.map((child, idx) =>
            renderBlockNode(child, `${key}-bq-${idx}`),
          )}
        </blockquote>
      );
  }
}

export function RichTextRenderer({
  content,
  className = "",
}: RichTextRendererProps) {
  const doc = parseRichTextDocument(content);
  if (!doc || !doc.content || doc.content.length === 0) {
    return null;
  }

  return (
    <div className={`min-w-0 space-y-4 break-words ${className}`.trim()}>
      {doc.content.map((node, index) => renderBlockNode(node, `rt-${index}`))}
    </div>
  );
}
