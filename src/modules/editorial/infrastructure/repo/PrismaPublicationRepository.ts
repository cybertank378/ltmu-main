import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  GalleryItemRecord,
  PostRecord,
  PublicationPostStatus,
  PublicationPostType,
  PublicationRepository,
  PublishedPostSlugEntry,
  UpsertGalleryItemData,
  UpsertPostData,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";

function mapPost(row: {
  id: string;
  type: string;
  title: string;
  slug: string;
  excerpt: string;
  contentJson: unknown;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  status: string;
  publishedAt: Date | null;
  authorId: string;
  author?: { name: string } | null;
  metaTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): PostRecord {
  return {
    id: row.id,
    type: row.type as PublicationPostType,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    contentJson: row.contentJson,
    coverImageUrl: row.coverImageUrl,
    coverImageAlt: row.coverImageAlt,
    status: row.status as PublicationPostStatus,
    publishedAt: row.publishedAt,
    authorId: row.authorId,
    authorName: row.author?.name,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    ogImageUrl: row.ogImageUrl,
    canonicalUrl: row.canonicalUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaPublicationRepository implements PublicationRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  private async resolveLocalUserId(preferredUserId: string): Promise<string> {
    // Autentikasi SSO berasal dari Takmir Digital sehingga actorId belum tentu
    // terdaftar di tabel lokal User (yang menjadi FK Post.authorId & GalleryItem.uploadedById).
    const directUser = await this.prisma.user.findUnique({
      where: { id: preferredUserId },
      select: { id: true },
    });
    if (directUser) {
      return directUser.id;
    }

    const fallbackAdmin = await this.prisma.user.findFirst({
      where: {
        role: { in: ["SUPER_ADMIN", "ADMIN_LTMNU"] },
      },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (fallbackAdmin) {
      return fallbackAdmin.id;
    }

    // Jika tabel lokal User belum berisi akun admin sama sekali (mis. seluruh login lewat SSO),
    // buat shadow record non-password agar relasi FK Post/GalleryItem tetap valid.
    const shadowEmail = `sso-${preferredUserId}@ltmnukotatangerang.local`;
    const shadowUser = await this.prisma.user.upsert({
      where: { email: shadowEmail },
      update: {},
      create: {
        id: preferredUserId,
        name: "Admin SSO LTMNU",
        email: shadowEmail,
        passwordHash: "!sso-managed-account!",
        role: "ADMIN_LTMNU",
        isActive: true,
      },
      select: { id: true },
    });
    return shadowUser.id;
  }

  public async listPosts(filter?: {
    readonly type?: PublicationPostType;
    readonly status?: PublicationPostStatus;
    readonly limit?: number;
  }): Promise<readonly PostRecord[]> {
    const rows = await this.prisma.post.findMany({
      where: {
        ...(filter?.type ? { type: filter.type } : {}),
        ...(filter?.status ? { status: filter.status } : {}),
      },
      include: {
        author: { select: { name: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: filter?.limit ?? 50,
    });
    return rows.map(mapPost);
  }

  public async findPostById(id: string): Promise<PostRecord | null> {
    const row = await this.prisma.post.findUnique({
      where: { id },
      include: { author: { select: { name: true } } },
    });
    return row ? mapPost(row) : null;
  }

  public async findPostBySlug(slug: string): Promise<PostRecord | null> {
    const row = await this.prisma.post.findUnique({
      where: { slug },
      include: { author: { select: { name: true } } },
    });
    return row ? mapPost(row) : null;
  }

  public async listPublishedPostSlugs(): Promise<
    readonly PublishedPostSlugEntry[]
  > {
    return this.prisma.post.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    });
  }

  public async upsertPost(data: UpsertPostData): Promise<PostRecord> {
    const contentJson = data.contentJson as unknown as Prisma.InputJsonValue;

    if (data.id) {
      const updated = await this.prisma.post.update({
        where: { id: data.id },
        data: {
          type: data.type,
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          contentJson,
          coverImageUrl: data.coverImageUrl ?? null,
          coverImageAlt: data.coverImageAlt ?? null,
          status: data.status,
          publishedAt: data.publishedAt ?? null,
          metaTitle: data.metaTitle ?? null,
          metaDescription: data.metaDescription ?? null,
          ogImageUrl: data.ogImageUrl ?? null,
          canonicalUrl: data.canonicalUrl ?? null,
        },
        include: { author: { select: { name: true } } },
      });
      return mapPost(updated);
    }

    const authorId = await this.resolveLocalUserId(data.authorId);

    const created = await this.prisma.post.create({
      data: {
        type: data.type,
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        contentJson,
        coverImageUrl: data.coverImageUrl ?? null,
        coverImageAlt: data.coverImageAlt ?? null,
        status: data.status,
        publishedAt: data.publishedAt ?? null,
        authorId,
        metaTitle: data.metaTitle ?? null,
        metaDescription: data.metaDescription ?? null,
        ogImageUrl: data.ogImageUrl ?? null,
        canonicalUrl: data.canonicalUrl ?? null,
      },
      include: { author: { select: { name: true } } },
    });
    return mapPost(created);
  }

  public async deletePostById(id: string): Promise<void> {
    await this.prisma.post.delete({ where: { id } });
  }

  public async listGalleryItems(
    onlyPublished = false,
  ): Promise<readonly GalleryItemRecord[]> {
    return this.prisma.galleryItem.findMany({
      where: onlyPublished ? { isPublished: true } : undefined,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  public async findGalleryItemById(
    id: string,
  ): Promise<GalleryItemRecord | null> {
    return this.prisma.galleryItem.findUnique({ where: { id } });
  }

  public async upsertGalleryItem(
    data: UpsertGalleryItemData,
  ): Promise<GalleryItemRecord> {
    if (data.id) {
      return this.prisma.galleryItem.update({
        where: { id: data.id },
        data: {
          title: data.title,
          category: data.category,
          caption: data.caption ?? null,
          imageUrl: data.imageUrl,
          imageAlt: data.imageAlt,
          eventDate: data.eventDate ?? null,
          sortOrder: data.sortOrder,
          isPublished: data.isPublished,
        },
      });
    }

    const uploadedById = await this.resolveLocalUserId(data.uploadedById);

    return this.prisma.galleryItem.create({
      data: {
        title: data.title,
        category: data.category,
        caption: data.caption ?? null,
        imageUrl: data.imageUrl,
        imageAlt: data.imageAlt,
        eventDate: data.eventDate ?? null,
        sortOrder: data.sortOrder,
        isPublished: data.isPublished,
        uploadedById,
      },
    });
  }

  public async deleteGalleryItemById(id: string): Promise<void> {
    await this.prisma.galleryItem.delete({ where: { id } });
  }
}
