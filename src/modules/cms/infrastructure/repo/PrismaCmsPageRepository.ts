import type {
  CmsPage,
  CmsSection,
  Prisma,
  PrismaClient,
} from "@/generated/prisma/client";
import { PrismaTransaction } from "@/libs/PrismaTransaction";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  CmsPageResponseDTO,
  UpsertCmsPageInput,
} from "@/modules/cms/domain/dto/CmsPageDTO";
import type { CmsPageRepositoryPort } from "@/modules/cms/domain/interfaces/CmsPageRepository";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";

function toRecord(value: Prisma.JsonValue): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function mapPage(
  page: CmsPage & { readonly sections: readonly CmsSection[] },
): CmsPageResponseDTO {
  return {
    id: page.id,
    slug: page.slug,
    locale: page.locale,
    title: page.title,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    ogImageUrl: page.ogImageUrl,
    status: page.status,
    publishedAt: page.publishedAt ? page.publishedAt.toISOString() : null,
    version: page.version,
    updatedAt: page.updatedAt.toISOString(),
    sections: [...page.sections]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((sec) => ({
        id: sec.id,
        sectionType: sec.sectionType,
        sortOrder: sec.sortOrder,
        contentJson: toRecord(sec.contentJson),
        isVisible: sec.isVisible,
      })),
  };
}

export class PrismaCmsPageRepository implements CmsPageRepositoryPort {
  private readonly prisma: PrismaClient;
  private readonly txRunner: PrismaTransaction;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
    this.txRunner = new PrismaTransaction(prismaClient);
  }

  public async findBySlugAndLocale(
    slug: string,
    locale: CmsLocaleCode,
    includeDraft = false,
  ): Promise<CmsPageResponseDTO | null> {
    const found = await this.prisma.cmsPage.findFirst({
      where: {
        slug,
        locale,
        deletedAt: null,
        ...(includeDraft ? {} : { status: "PUBLISHED" }),
      },
      include: {
        sections: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    return found ? mapPage(found) : null;
  }

  public async upsertPageWithRevision(params: {
    readonly input: UpsertCmsPageInput;
    readonly authorUserId: string;
    readonly beforeSnapshot: CmsPageResponseDTO | null;
  }): Promise<CmsPageResponseDTO> {
    return this.txRunner.run(async (tx) => {
      const nextVersion = (params.beforeSnapshot?.version ?? 0) + 1;
      const publishedAt =
        params.input.status === "PUBLISHED" ? new Date() : null;

      const page = await tx.cmsPage.upsert({
        where: {
          slug_locale: {
            slug: params.input.slug,
            locale: params.input.locale,
          },
        },
        update: {
          title: params.input.title,
          seoTitle: params.input.seoTitle ?? null,
          seoDescription: params.input.seoDescription ?? null,
          ogImageUrl: params.input.ogImageUrl ?? null,
          status: params.input.status,
          publishedAt,
          version: nextVersion,
          deletedAt: null,
        },
        create: {
          slug: params.input.slug,
          locale: params.input.locale,
          title: params.input.title,
          seoTitle: params.input.seoTitle ?? null,
          seoDescription: params.input.seoDescription ?? null,
          ogImageUrl: params.input.ogImageUrl ?? null,
          status: params.input.status,
          publishedAt,
          version: 1,
          authorUserId: params.authorUserId,
        },
      });

      await tx.cmsSection.deleteMany({ where: { pageId: page.id } });
      if (params.input.sections.length > 0) {
        await tx.cmsSection.createMany({
          data: params.input.sections.map((section) => ({
            pageId: page.id,
            sectionType: section.sectionType,
            sortOrder: section.sortOrder,
            contentJson: section.contentJson as Prisma.InputJsonValue,
            isVisible: section.isVisible ?? true,
          })),
        });
      }

      const fullPage = await tx.cmsPage.findUniqueOrThrow({
        where: { id: page.id },
        include: { sections: { orderBy: { sortOrder: "asc" } } },
      });
      const mapped = mapPage(fullPage);

      await tx.cmsContentRevision.create({
        data: {
          resourceType: "CmsPage",
          resourceId: mapped.id,
          version: mapped.version,
          actorId: params.authorUserId,
          action: params.beforeSnapshot ? "UPDATE" : "CREATE",
          ...(params.beforeSnapshot
            ? {
                beforeSnapshot:
                  params.beforeSnapshot as unknown as Prisma.InputJsonValue,
              }
            : {}),
          afterSnapshot: mapped as unknown as Prisma.InputJsonValue,
          diffSummary:
            params.input.diffSummary?.trim() ||
            `Simpan halaman ${mapped.slug} (${mapped.locale}) v${mapped.version}`,
        },
      });

      return mapped;
    });
  }
}
