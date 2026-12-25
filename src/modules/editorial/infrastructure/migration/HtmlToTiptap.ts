import { isSafeRichTextHref } from "@/core/security/richText";
import type {
  RichTextBlockNode,
  RichTextDocument,
  RichTextInlineNode,
  RichTextMark,
} from "@/modules/editorial/domain/value-objects/RichTextJson";

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

export function stripDangerousHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<iframe\b[^>]*\/?>/gi, "")
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

function stripAllTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

function parseInlineHtml(html: string): readonly RichTextInlineNode[] {
  const nodes: RichTextInlineNode[] = [];
  const tokenRegex =
    /(<(strong|b|em|i)\b[^>]*>[\s\S]*?<\/\2>|<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>[\s\S]*?<\/a>)/gi;

  let lastIndex = 0;
  for (const match of html.matchAll(tokenRegex)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      const plain = stripAllTags(html.slice(lastIndex, matchIndex));
      if (plain.length > 0) {
        nodes.push({ type: "text", text: plain });
      }
    }

    const fullMatch = match[0];
    const tagName = match[2]?.toLowerCase();
    const href = match[3] ?? match[4];

    if (tagName === "strong" || tagName === "b") {
      const text = stripAllTags(fullMatch);
      if (text.length > 0) {
        nodes.push({ type: "text", text, marks: [{ type: "bold" }] });
      }
    } else if (tagName === "em" || tagName === "i") {
      const text = stripAllTags(fullMatch);
      if (text.length > 0) {
        nodes.push({ type: "text", text, marks: [{ type: "italic" }] });
      }
    } else if (href !== undefined) {
      const text = stripAllTags(fullMatch);
      if (text.length > 0) {
        const marks: RichTextMark[] = isSafeRichTextHref(href)
          ? [{ type: "link", attrs: { href: href.trim() } }]
          : [];
        nodes.push(
          marks.length > 0
            ? { type: "text", text, marks }
            : { type: "text", text },
        );
      }
    }

    lastIndex = matchIndex + fullMatch.length;
  }

  if (lastIndex < html.length) {
    const trailing = stripAllTags(html.slice(lastIndex));
    if (trailing.length > 0) {
      nodes.push({ type: "text", text: trailing });
    }
  }

  return nodes;
}

export function convertHtmlToTiptapJson(rawHtml: string): RichTextDocument {
  const sanitized = stripDangerousHtml(rawHtml);
  const blocks: RichTextBlockNode[] = [];

  const blockRegex = /<(h[1-4]|p|blockquote|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi;

  for (const match of sanitized.matchAll(blockRegex)) {
    const tag = match[1]?.toLowerCase();
    const inner = match[2] ?? "";

    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const level = Number(tag.slice(1)) as 1 | 2 | 3 | 4;
      const inline = parseInlineHtml(inner);
      if (inline.length > 0) {
        blocks.push({ type: "heading", attrs: { level }, content: inline });
      }
    } else if (tag === "p") {
      const inline = parseInlineHtml(inner);
      if (inline.length > 0) {
        blocks.push({ type: "paragraph", content: inline });
      }
    } else if (tag === "blockquote") {
      const inline = parseInlineHtml(inner);
      if (inline.length > 0) {
        blocks.push({
          type: "blockquote",
          content: [{ type: "paragraph", content: inline }],
        });
      }
    } else if (tag === "ul" || tag === "ol") {
      const items: {
        readonly type: "listItem";
        readonly content: readonly RichTextBlockNode[];
      }[] = [];
      for (const liMatch of inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
        const inline = parseInlineHtml(liMatch[1] ?? "");
        if (inline.length > 0) {
          items.push({
            type: "listItem",
            content: [{ type: "paragraph", content: inline }],
          });
        }
      }
      if (items.length > 0) {
        blocks.push({
          type: tag === "ul" ? "bulletList" : "orderedList",
          content: items,
        });
      }
    }
  }

  if (blocks.length === 0) {
    const fallbackText = stripAllTags(sanitized);
    if (fallbackText.length > 0) {
      blocks.push({
        type: "paragraph",
        content: [{ type: "text", text: fallbackText }],
      });
    }
  }

  return {
    type: "doc",
    content: blocks,
  };
}
