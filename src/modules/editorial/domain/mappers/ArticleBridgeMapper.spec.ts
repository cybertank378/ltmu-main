import { describe, expect, it } from "vitest";
import {
  inferPostTypeFromCategory,
  mapArticleStatusToPostStatus,
  mapArticleToPostData,
} from "@/modules/editorial/domain/mappers/ArticleBridgeMapper";

describe("ArticleBridgeMapper", () => {
  it("memetakan status Article ke PostStatus termasuk soft-delete menjadi ARCHIVED", () => {
    expect(mapArticleStatusToPostStatus("DRAFT", null)).toBe("DRAFT");
    expect(mapArticleStatusToPostStatus("REVIEW", null)).toBe("DRAFT");
    expect(mapArticleStatusToPostStatus("PUBLISHED", null)).toBe("PUBLISHED");
    expect(mapArticleStatusToPostStatus("PUBLISHED", new Date())).toBe(
      "ARCHIVED",
    );
  });

  it("menentukan PostType dari kategori artikel", () => {
    expect(inferPostTypeFromCategory("Khutbah Jumat")).toBe("KHUTBAH");
    expect(inferPostTypeFromCategory("Berita Kegiatan")).toBe("NEWS");
  });

  it("memetakan Article menjadi payload Post dengan contentJson Tiptap", () => {
    const publishedAt = new Date("2026-12-20T08:00:00.000Z");
    const result = mapArticleToPostData(
      {
        title: "Khutbah Jumat: Menjaga Kemakmuran Masjid",
        slug: "khutbah-jumat-menjaga-kemakmuran-masjid",
        excerpt: "Ringkasan naskah khutbah.",
        category: "Khutbah Jumat",
        coverImage: "/uploads/khutbah.webp",
        status: "PUBLISHED",
        publishedAt,
        deletedAt: null,
      },
      {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Isi khutbah." }],
          },
        ],
      },
      "user-admin-1",
    );

    expect(result.type).toBe("KHUTBAH");
    expect(result.status).toBe("PUBLISHED");
    expect(result.publishedAt).toEqual(publishedAt);
    expect(result.coverImageUrl).toBe("/uploads/khutbah.webp");
    expect(result.authorId).toBe("user-admin-1");
  });
});
