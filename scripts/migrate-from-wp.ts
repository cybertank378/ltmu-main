import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { env } from "../src/core/config/env";
import { type Prisma, PrismaClient } from "../src/generated/prisma/client";
import { convertHtmlToTiptapJson } from "../src/modules/editorial/infrastructure/migration/HtmlToTiptap";
import { LocalStorageAdapter } from "../src/modules/media/infrastructure/storage/WebpLocalStorageAdapter";
import { S3StorageAdapter } from "../src/modules/media/infrastructure/storage/WebpS3StorageAdapter";

try {
  process.loadEnvFile();
} catch {
  // Ignore when .env is injected by environment
}

interface WpPostPayload {
  readonly slug: string;
  readonly date_gmt?: string;
  readonly title?: { readonly rendered?: string };
  readonly excerpt?: { readonly rendered?: string };
  readonly content?: { readonly rendered?: string };
  readonly _embedded?: {
    readonly "wp:featuredmedia"?: ReadonlyArray<{
      readonly source_url?: string;
      readonly alt_text?: string;
    }>;
  };
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function createStorageAdapter() {
  if (
    env.STORAGE_DRIVER === "s3" &&
    env.S3_BUCKET &&
    env.S3_ACCESS_KEY_ID &&
    env.S3_SECRET_ACCESS_KEY &&
    env.S3_PUBLIC_URL
  ) {
    return new S3StorageAdapter({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      bucket: env.S3_BUCKET,
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      publicUrl: env.S3_PUBLIC_URL,
    });
  }
  return new LocalStorageAdapter();
}

async function main(): Promise<void> {
  const wpEndpoint =
    process.env.WP_API_URL ??
    "https://ltmnukotatangerang.com/wp-json/wp/v2/posts?_embed&per_page=100";

  const pool = new Pool({ connectionString: env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
  const storage = createStorageAdapter();

  try {
    const adminUser = await prisma.user.findFirst({
      where: { role: "SUPER_ADMIN" },
    });
    if (!adminUser) {
      throw new Error(
        "Akun SUPER_ADMIN belum ditemukan. Jalankan prisma/seed.ts terlebih dahulu.",
      );
    }

    const response = await fetch(wpEndpoint, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(
        `Gagal mengambil data WordPress (${response.status}): ${wpEndpoint}`,
      );
    }

    const wpPosts = (await response.json()) as readonly WpPostPayload[];
    let importedCount = 0;

    for (const wpPost of wpPosts) {
      const slug = wpPost.slug?.trim();
      if (!slug) {
        continue;
      }

      const title = stripTags(wpPost.title?.rendered ?? slug);
      const excerpt =
        stripTags(wpPost.excerpt?.rendered ?? "") || title.slice(0, 160);
      const contentJson = convertHtmlToTiptapJson(
        wpPost.content?.rendered ?? "",
      );

      let coverImageUrl: string | null = null;
      const featuredMedia = wpPost._embedded?.["wp:featuredmedia"]?.[0];
      const coverImageAlt = featuredMedia?.alt_text?.trim() || title;

      if (featuredMedia?.source_url) {
        try {
          const imgRes = await fetch(featuredMedia.source_url);
          if (imgRes.ok) {
            const mimeType =
              imgRes.headers.get("content-type")?.split(";")[0]?.trim() ??
              "image/jpeg";
            const buffer = Buffer.from(await imgRes.arrayBuffer());
            const uploaded = await storage.uploadImage({
              buffer,
              mimeType,
              originalFilename: `${slug}.jpg`,
              folder: "wp-migrated",
            });
            coverImageUrl = uploaded.url;
          }
        } catch (imgError: unknown) {
          console.warn(
            `[migrate-from-wp] Gagal migrasi gambar untuk ${slug}:`,
            imgError instanceof Error ? imgError.message : String(imgError),
          );
        }
      }

      const publishedAt = wpPost.date_gmt
        ? new Date(`${wpPost.date_gmt}Z`)
        : new Date();
      const postType = title.toLowerCase().includes("khutbah")
        ? "KHUTBAH"
        : "NEWS";

      await prisma.post.upsert({
        where: { slug },
        update: {
          title,
          excerpt,
          contentJson: contentJson as unknown as Prisma.InputJsonValue,
          ...(coverImageUrl ? { coverImageUrl, coverImageAlt } : {}),
        },
        create: {
          type: postType,
          title,
          slug,
          excerpt,
          contentJson: contentJson as unknown as Prisma.InputJsonValue,
          coverImageUrl,
          coverImageAlt,
          status: "PUBLISHED",
          publishedAt: Number.isNaN(publishedAt.getTime())
            ? new Date()
            : publishedAt,
          authorId: adminUser.id,
          metaTitle: title.slice(0, 60),
          metaDescription: excerpt.slice(0, 160),
        },
      });
      importedCount += 1;
    }

    console.info(
      `[migrate-from-wp] Migrasi selesai secara idempoten. Total post diproses: ${importedCount}`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("[migrate-from-wp] Fatal error:", error);
  process.exitCode = 1;
});
