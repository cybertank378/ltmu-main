import { z } from "zod";

export const richTextMarkSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({
    type: z.literal("link"),
    attrs: z.object({
      href: z.string().min(1),
      target: z.enum(["_blank", "_self"]).optional(),
    }),
  }),
]);

export type RichTextMark = z.infer<typeof richTextMarkSchema>;

export interface RichTextTextNode {
  readonly type: "text";
  readonly text: string;
  readonly marks?: readonly RichTextMark[];
}

export interface RichTextParagraphNode {
  readonly type: "paragraph";
  readonly content?: readonly RichTextInlineNode[];
}

export interface RichTextHeadingNode {
  readonly type: "heading";
  readonly attrs?: {
    readonly level?: 1 | 2 | 3 | 4;
  };
  readonly content?: readonly RichTextInlineNode[];
}

export interface RichTextImageNode {
  readonly type: "image";
  readonly attrs: {
    readonly src: string;
    readonly alt?: string;
  };
}

export interface RichTextListItemNode {
  readonly type: "listItem";
  readonly content?: readonly RichTextBlockNode[];
}

export interface RichTextBulletListNode {
  readonly type: "bulletList";
  readonly content?: readonly RichTextListItemNode[];
}

export interface RichTextOrderedListNode {
  readonly type: "orderedList";
  readonly content?: readonly RichTextListItemNode[];
}

export interface RichTextBlockquoteNode {
  readonly type: "blockquote";
  readonly content?: readonly RichTextBlockNode[];
}

export type RichTextInlineNode = RichTextTextNode;

export type RichTextBlockNode =
  | RichTextParagraphNode
  | RichTextHeadingNode
  | RichTextImageNode
  | RichTextBulletListNode
  | RichTextOrderedListNode
  | RichTextBlockquoteNode;

export interface RichTextDocument {
  readonly type: "doc";
  readonly content?: readonly RichTextBlockNode[];
}

const textNodeSchema: z.ZodType<RichTextTextNode> = z.object({
  type: z.literal("text"),
  text: z.string(),
  marks: z.array(richTextMarkSchema).optional(),
});

const paragraphNodeSchema: z.ZodType<RichTextParagraphNode> = z.object({
  type: z.literal("paragraph"),
  content: z.array(textNodeSchema).optional(),
});

const headingNodeSchema: z.ZodType<RichTextHeadingNode> = z.object({
  type: z.literal("heading"),
  attrs: z
    .object({
      level: z
        .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])
        .optional(),
    })
    .optional(),
  content: z.array(textNodeSchema).optional(),
});

const imageNodeSchema: z.ZodType<RichTextImageNode> = z.object({
  type: z.literal("image"),
  attrs: z.object({
    src: z.string().min(1),
    alt: z.string().optional(),
  }),
});

const blockNodeSchema: z.ZodType<RichTextBlockNode> = z.lazy(() =>
  z.union([
    paragraphNodeSchema,
    headingNodeSchema,
    imageNodeSchema,
    z.object({
      type: z.literal("bulletList"),
      content: z.array(listItemNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("orderedList"),
      content: z.array(listItemNodeSchema).optional(),
    }),
    z.object({
      type: z.literal("blockquote"),
      content: z.array(blockNodeSchema).optional(),
    }),
  ]),
);

const listItemNodeSchema: z.ZodType<RichTextListItemNode> = z.object({
  type: z.literal("listItem"),
  content: z.array(blockNodeSchema).optional(),
});

export const richTextDocumentSchema: z.ZodType<RichTextDocument> = z.object({
  type: z.literal("doc"),
  content: z.array(blockNodeSchema).optional(),
});

export function isSafeRichTextHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

function sanitizeInlineNodes(
  nodes: readonly RichTextInlineNode[] | undefined,
): readonly RichTextInlineNode[] | undefined {
  if (!nodes) {
    return undefined;
  }
  return nodes.map((node) => {
    if (!node.marks || node.marks.length === 0) {
      return node;
    }
    const safeMarks = node.marks.filter((mark) =>
      mark.type === "link" ? isSafeRichTextHref(mark.attrs.href) : true,
    );
    return safeMarks.length > 0
      ? { ...node, marks: safeMarks }
      : { type: "text", text: node.text };
  });
}

function sanitizeBlockNodes(
  nodes: readonly RichTextBlockNode[] | undefined,
): readonly RichTextBlockNode[] | undefined {
  if (!nodes) {
    return undefined;
  }
  const output: RichTextBlockNode[] = [];
  for (const node of nodes) {
    if (node.type === "paragraph") {
      output.push({
        type: "paragraph",
        content: sanitizeInlineNodes(node.content),
      });
    } else if (node.type === "heading") {
      output.push({
        type: "heading",
        attrs: node.attrs,
        content: sanitizeInlineNodes(node.content),
      });
    } else if (node.type === "image") {
      if (isSafeRichTextHref(node.attrs.src)) {
        output.push(node);
      }
    } else if (node.type === "bulletList" || node.type === "orderedList") {
      output.push({
        type: node.type,
        content: node.content?.map((item) => ({
          type: "listItem",
          content: sanitizeBlockNodes(item.content),
        })),
      });
    } else if (node.type === "blockquote") {
      output.push({
        type: "blockquote",
        content: sanitizeBlockNodes(node.content),
      });
    }
  }
  return output;
}

export function sanitizeRichTextDocument(
  doc: RichTextDocument,
): RichTextDocument {
  return {
    type: "doc",
    content: sanitizeBlockNodes(doc.content),
  };
}

export function parseRichTextDocument(input: unknown): RichTextDocument | null {
  const parsed = richTextDocumentSchema.safeParse(input);
  if (!parsed.success) {
    return null;
  }
  return sanitizeRichTextDocument(parsed.data);
}
