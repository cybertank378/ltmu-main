import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { type Prisma, PrismaClient } from "@/generated/prisma/client";
import { mapArticleToPostData } from "@/modules/editorial/domain/mappers/ArticleBridgeMapper";
import { convertHtmlToTiptapJson } from "@/modules/editorial/infrastructure/migration/HtmlToTiptap";

const shouldApply = process.argv.includes("--apply");

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DIRECT_URL atau DATABASE_URL belum disetel.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const [articles, existingPosts, users] = await Promise.all([
      prisma.article.findMany({
        orderBy: [{ publishedAt: "asc" }, { createdAt: "asc" }],
      }),
      prisma.post.findMany({
        select: { slug: true },
      }),
      prisma.user.findMany({
        select: { id: true, isActive: true, role: true },
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    const existingSlugs = new Set(existingPosts.map((p) => p.slug));
    const validUserIds = new Set(users.map((u) => u.id));
    const fallbackAdmin = users.find((u) => u.isActive) ?? users[0];

    const pendingArticles = articles.filter((a) => !existingSlugs.has(a.slug));
    const fallbackCount = pendingArticles.filter(
      (a) => !validUserIds.has(a.authorUserId),
    ).length;

    console.log(
      JSON.stringify(
        {
          mode: shouldApply ? "APPLY" : "DRY_RUN",
          articlesTotal: articles.length,
          alreadyMigrated: articles.length - pendingArticles.length,
          toMigrate: pendingArticles.length,
          usingFallbackAuthor: fallbackCount,
        },
        null,
        2,
      ),
    );

    if (!shouldApply || pendingArticles.length === 0) {
      return;
    }

    if (fallbackCount > 0 && !fallbackAdmin) {
      throw new Error(
        "Tidak ditemukan user di tabel User sebagai fallback authorId untuk Post.",
      );
    }

    await prisma.$transaction(async (tx) => {
      for (const article of pendingArticles) {
        const authorId = validUserIds.has(article.authorUserId)
          ? article.authorUserId
          : (fallbackAdmin?.id ?? "");
        const contentJson = convertHtmlToTiptapJson(article.content);
        const mapped = mapArticleToPostData(article, contentJson, authorId);

        await tx.post.create({
          data: {
            type: mapped.type,
            title: mapped.title,
            slug: mapped.slug,
            excerpt: mapped.excerpt,
            contentJson: mapped.contentJson as unknown as Prisma.InputJsonValue,
            coverImageUrl: mapped.coverImageUrl,
            coverImageAlt: mapped.coverImageAlt,
            status: mapped.status,
            publishedAt: mapped.publishedAt,
            authorId: mapped.authorId,
          },
        });
      }
    });

    console.log(
      `Backfill selesai: ${pendingArticles.length} artikel dimigrasikan ke tabel Post.`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Gagal menjalankan backfill Article -> Post:", error);
  process.exit(1);
});
