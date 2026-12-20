import { describe, expect, it } from "vitest";
import {
  isSafeRichTextHref,
  parseRichTextDocument,
} from "../../../src/modules/editorial/domain/value-objects/RichTextJson";

describe("RichTextJson validation & sanitization", () => {
  it("should accept valid https://, mailto:, and relative paths while rejecting javascript: and data: URLs", () => {
    // Arrange
    const safeUrls = [
      "https://ltmnukotatangerang.com/profil",
      "mailto:sekretariat@ltmnukotatangerang.com",
      "/program/kegiatan",
    ];
    const unsafeUrls = [
      "javascript:alert(1)",
      "JAVASCRIPT:void(0)",
      "data:text/html,<script>alert(1)</script>",
      "//evil.example/redirect",
    ];

    // Act & Assert
    for (const url of safeUrls) {
      expect(isSafeRichTextHref(url)).toBe(true);
    }
    for (const url of unsafeUrls) {
      expect(isSafeRichTextHref(url)).toBe(false);
    }
  });

  it("should strip unsafe javascript: link marks and unsafe image src during parseRichTextDocument", () => {
    // Arrange
    const payload = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Tautan berbahaya",
              marks: [
                {
                  type: "link",
                  attrs: { href: "javascript:alert('xss')" },
                },
                { type: "bold" },
              ],
            },
          ],
        },
        {
          type: "image",
          attrs: {
            src: "javascript:alert('img')",
            alt: "Gambar berbahaya",
          },
        },
        {
          type: "image",
          attrs: {
            src: "/uploads/posts/masjid.webp",
            alt: "Masjid aman",
          },
        },
      ],
    };

    // Act
    const sanitized = parseRichTextDocument(payload);
    const serialized = JSON.stringify(sanitized);

    // Assert
    expect(sanitized).not.toBeNull();
    expect(serialized).not.toContain("javascript:");
    expect(serialized).toContain("Tautan berbahaya");
    expect(serialized).toContain("/uploads/posts/masjid.webp");
    expect(sanitized?.content).toHaveLength(2);
  });
});
