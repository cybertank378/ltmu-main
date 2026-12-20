import { describe, expect, it } from "vitest";
import { parseRichTextDocument } from "../../../src/modules/editorial/domain/value-objects/RichTextJson";
import { convertHtmlToTiptapJson } from "../../../src/modules/editorial/infrastructure/migration/HtmlToTiptap";

describe("convertHtmlToTiptapJson", () => {
  it("should convert WordPress HTML headings, paragraphs, lists, and safe links into valid Tiptap JSON", () => {
    // Arrange
    const wpHtml = `
      <h2>Penguatan Takmir Masjid</h2>
      <p>Program <strong>LTMNU Kota Tangerang</strong> tersedia di <a href="https://ltmnukotatangerang.com/profil">halaman profil</a>.</p>
      <ul>
        <li>Idarah masjid profesional</li>
        <li>Imarah dan <em>dakwah moderat</em></li>
      </ul>
    `;

    // Act
    const doc = convertHtmlToTiptapJson(wpHtml);
    const validated = parseRichTextDocument(doc);

    // Assert
    expect(validated).not.toBeNull();
    expect(doc.type).toBe("doc");
    expect(doc.content).toHaveLength(3);
    expect(doc.content?.[0]?.type).toBe("heading");
    expect(doc.content?.[1]?.type).toBe("paragraph");
    expect(doc.content?.[2]?.type).toBe("bulletList");
  });

  it("should strip dangerous tags (<script>, <iframe>), inline onerror handlers, and javascript: links", () => {
    // Arrange
    const maliciousHtml = `
      <script>alert("xss")</script>
      <iframe src="https://evil.example/phish"></iframe>
      <p><img src="x" onerror="alert(1)" />Konten aman dengan <a href="javascript:alert(2)">tautan berbahaya</a>.</p>
    `;

    // Act
    const doc = convertHtmlToTiptapJson(maliciousHtml);
    const serialized = JSON.stringify(doc);

    // Assert
    expect(serialized).not.toContain("script");
    expect(serialized).not.toContain("iframe");
    expect(serialized).not.toContain("onerror");
    expect(serialized).not.toContain("javascript:");
    expect(serialized).toContain("Konten aman dengan");
    expect(serialized).toContain("tautan berbahaya");
  });
});
