import {
  calculatePaginationOffset,
  type PaginationQuery,
} from "@/core/base/PaginationDTO";
import type { Article, Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type { PublicationProps } from "@/modules/publications/domain/dto/PublicationDTO";
import { PublicationEntity } from "@/modules/publications/domain/entities/PublicationEntity";
import type {
  PublicationListFilter,
  PublicationRepository,
} from "@/modules/publications/domain/interfaces/PublicationRepository";

function toEntity(record: Article): PublicationEntity {
  return PublicationEntity.create(record.id, {
    title: record.title,
    slug: record.slug,
    excerpt: record.excerpt,
    content: record.content,
    category: record.category,
    coverImage: record.coverImage,
    status: record.status,
    authorUserId: record.authorUserId,
    publishedAt: record.publishedAt,
    deletedAt: record.deletedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
}

export class PrismaPublicationRepository implements PublicationRepository {
  private readonly prisma: PrismaClient;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  public async create(
    data: Omit<PublicationProps, "createdAt" | "updatedAt" | "deletedAt">,
  ): Promise<PublicationEntity> {
    const created = await this.prisma.article.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        category: data.category,
        coverImage: data.coverImage,
        status: data.status,
        authorUserId: data.authorUserId,
        publishedAt: data.publishedAt,
      },
    });
    return toEntity(created);
  }

  public async findById(
    id: string,
    includeDeleted = false,
  ): Promise<PublicationEntity | null> {
    const record = await this.prisma.article.findFirst({
      where: {
        id,
        ...(includeDeleted ? {} : { deletedAt: null }),
      },
    });
    return record ? toEntity(record) : null;
  }

  public async findBySlug(slug: string): Promise<PublicationEntity | null> {
    const record = await this.prisma.article.findUnique({
      where: { slug },
    });
    return record ? toEntity(record) : null;
  }

  public async list(
    query: PaginationQuery,
    filter: PublicationListFilter,
  ): Promise<{ items: PublicationEntity[]; totalItems: number }> {
    const where: Prisma.ArticleWhereInput = {
      ...(filter.includeDeleted ? {} : { deletedAt: null }),
      ...(filter.category ? { category: filter.category } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search
        ? {
            OR: [
              { title: { contains: filter.search, mode: "insensitive" } },
              { excerpt: { contains: filter.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [records, totalItems] = await Promise.all([
      this.prisma.article.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        skip: calculatePaginationOffset(query),
        take: query.limit,
      }),
      this.prisma.article.count({ where }),
    ]);

    return {
      items: records.map(toEntity),
      totalItems,
    };
  }

  public async softDelete(
    id: string,
    deletedAt: Date,
  ): Promise<PublicationEntity | null> {
    const existing = await this.prisma.article.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.article.update({
      where: { id },
      data: { deletedAt },
    });
    return toEntity(updated);
  }

  public async restore(id: string): Promise<PublicationEntity | null> {
    const existing = await this.prisma.article.findFirst({
      where: { id, deletedAt: { not: null } },
    });
    if (!existing) {
      return null;
    }

    const restored = await this.prisma.article.update({
      where: { id },
      data: { deletedAt: null },
    });
    return toEntity(restored);
  }
}
