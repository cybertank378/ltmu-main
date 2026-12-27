import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { ContentQueryBuilder } from "@/modules/cms/domain/builders/ContentQueryBuilder";
import type {
  CreateContentRequestDTO,
  UpdateContentRequestDTO,
} from "@/modules/cms/domain/dto/ContentRequestDTO";
import type { ContentEntity } from "@/modules/cms/domain/entities/ContentEntity";
import type {
  IContentRepository,
  PaginatedContentEntities,
} from "@/modules/cms/domain/interfaces/ContentInterfaces";
import { mapPersistenceToContentEntity } from "@/modules/cms/domain/mappers/ContentMapper";
import type { ContentFilter } from "@/modules/cms/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/cms/domain/types/ContentInclude";

export class ContentRepository implements IContentRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async paginate(
    filter: ContentFilter,
    include: ContentInclude = { sections: true },
  ): Promise<PaginatedContentEntities> {
    const built = new ContentQueryBuilder(filter, include).build();
    const where: Prisma.CmsPageWhereInput =
      built.where as Prisma.CmsPageWhereInput;
    const prismaInclude: Prisma.CmsPageInclude | undefined = built.include;

    const [rows, total] = await Promise.all([
      this.prisma.cmsPage.findMany({
        where,
        include: prismaInclude,
        orderBy: [{ updatedAt: "desc" }],
        skip: built.skip,
        take: built.take,
      }),
      this.prisma.cmsPage.count({ where }),
    ]);

    return {
      items: rows.map(mapPersistenceToContentEntity),
      meta: {
        total,
        page: built.page,
        limit: built.limit,
        totalPages: Math.max(1, Math.ceil(total / built.limit)),
      },
    };
  }

  public async findById(
    id: string,
    include: ContentInclude = { sections: true },
  ): Promise<ContentEntity | null> {
    const row = await this.prisma.cmsPage.findUnique({
      where: { id },
      include: include.sections
        ? { sections: { orderBy: { sortOrder: "asc" } } }
        : undefined,
    });
    return row ? mapPersistenceToContentEntity(row) : null;
  }

  public async findByCodeAndLocale(
    code: string,
    locale: "id" | "en",
  ): Promise<ContentEntity | null> {
    const row = await this.prisma.cmsPage.findUnique({
      where: {
        slug_locale: {
          slug: code,
          locale,
        },
      },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });
    return row ? mapPersistenceToContentEntity(row) : null;
  }

  public async create(
    dto: CreateContentRequestDTO,
    authorUserId: string,
  ): Promise<ContentEntity> {
    const created = await this.prisma.cmsPage.create({
      data: {
        slug: dto.code,
        locale: dto.locale,
        title: dto.title,
        body: dto.body ?? null,
        seoTitle: dto.seoTitle ?? null,
        seoDescription: dto.seoDescription ?? null,
        ogImageUrl: dto.ogImageUrl ?? null,
        status: dto.status,
        publishedAt: dto.status === "PUBLISHED" ? new Date() : null,
        authorUserId,
        ...(dto.sections && dto.sections.length > 0
          ? {
              sections: {
                create: dto.sections.map((section) => ({
                  sectionType: section.sectionType,
                  sortOrder: section.sortOrder,
                  contentJson:
                    section.contentJson as unknown as Prisma.InputJsonValue,
                  isVisible: section.isVisible,
                })),
              },
            }
          : {}),
      },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });

    return mapPersistenceToContentEntity(created);
  }

  public async update(
    id: string,
    dto: UpdateContentRequestDTO,
  ): Promise<ContentEntity> {
    const updated = await this.prisma.$transaction(async (tx) => {
      if (dto.sections) {
        await tx.cmsSection.deleteMany({ where: { pageId: id } });
      }

      return tx.cmsPage.update({
        where: { id },
        data: {
          ...(dto.code !== undefined ? { slug: dto.code } : {}),
          ...(dto.locale !== undefined ? { locale: dto.locale } : {}),
          ...(dto.title !== undefined ? { title: dto.title } : {}),
          ...(dto.body !== undefined ? { body: dto.body } : {}),
          ...(dto.seoTitle !== undefined ? { seoTitle: dto.seoTitle } : {}),
          ...(dto.seoDescription !== undefined
            ? { seoDescription: dto.seoDescription }
            : {}),
          ...(dto.ogImageUrl !== undefined
            ? { ogImageUrl: dto.ogImageUrl }
            : {}),
          ...(dto.status !== undefined
            ? {
                status: dto.status,
                ...(dto.status === "PUBLISHED"
                  ? { publishedAt: new Date() }
                  : {}),
              }
            : {}),
          version: { increment: 1 },
          ...(dto.sections
            ? {
                sections: {
                  create: dto.sections.map((section) => ({
                    sectionType: section.sectionType,
                    sortOrder: section.sortOrder,
                    contentJson:
                      section.contentJson as unknown as Prisma.InputJsonValue,
                    isVisible: section.isVisible,
                  })),
                },
              }
            : {}),
        },
        include: { sections: { orderBy: { sortOrder: "asc" } } },
      });
    });

    return mapPersistenceToContentEntity(updated);
  }

  public async softDelete(id: string): Promise<ContentEntity> {
    const deleted = await this.prisma.cmsPage.update({
      where: { id },
      data: { deletedAt: new Date() },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });
    return mapPersistenceToContentEntity(deleted);
  }

  public async restore(id: string): Promise<ContentEntity> {
    const restored = await this.prisma.cmsPage.update({
      where: { id },
      data: { deletedAt: null },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    });
    return mapPersistenceToContentEntity(restored);
  }
}
