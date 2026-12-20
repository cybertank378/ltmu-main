export interface TiptapJsonNode {
  readonly type: string;
  readonly attrs?: Readonly<Record<string, unknown>>;
  readonly text?: string;
  readonly marks?: readonly {
    readonly type: string;
    readonly attrs?: Readonly<Record<string, unknown>>;
  }[];
  readonly content?: readonly TiptapJsonNode[];
}

export function tryParseTiptapDoc(value: string): TiptapJsonNode | null {
  const trimmed = value.trim();
  if (!trimmed.startsWith("{")) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "type" in parsed &&
      (parsed as { readonly type?: unknown }).type === "doc"
    ) {
      return parsed as TiptapJsonNode;
    }
    return null;
  } catch {
    return null;
  }
}

export function plainTextToTiptapJson(text: string): string {
  const existingDoc = tryParseTiptapDoc(text);
  if (existingDoc) {
    return JSON.stringify(existingDoc);
  }
  const paragraphs = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    }));

  return JSON.stringify({
    type: "doc",
    content:
      paragraphs.length > 0 ? paragraphs : [{ type: "paragraph", content: [] }],
  });
}

export function missionsToTiptapJson(missions: readonly string[]): string {
  if (missions.length === 1) {
    const existingDoc = tryParseTiptapDoc(missions[0]);
    if (existingDoc) {
      return JSON.stringify(existingDoc);
    }
  }

  const items = missions
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => ({
      type: "listItem",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: line }],
        },
      ],
    }));

  if (items.length === 0) {
    return JSON.stringify({
      type: "doc",
      content: [{ type: "paragraph", content: [] }],
    });
  }

  return JSON.stringify({
    type: "doc",
    content: [
      {
        type: "orderedList",
        content: items,
      },
    ],
  });
}
