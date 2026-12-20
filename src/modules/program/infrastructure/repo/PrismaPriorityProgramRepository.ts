import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  ListPriorityProgramsFilter,
  PriorityProgramRecord,
  PriorityProgramRepository,
  PriorityProgramStatus,
  UpsertPriorityProgramData,
} from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";

export class PrismaPriorityProgramRepository
  implements PriorityProgramRepository
{
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async list(
    filter?: ListPriorityProgramsFilter,
  ): Promise<readonly PriorityProgramRecord[]> {
    const rows = await this.prisma.priorityProgram.findMany({
      where: {
        ...(filter?.status ? { status: filter.status } : {}),
        ...(filter?.onlyPublished ? { isPublished: true } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return rows.map((row) => ({
      ...row,
      status: row.status as PriorityProgramStatus,
    }));
  }

  public async findById(id: string): Promise<PriorityProgramRecord | null> {
    const row = await this.prisma.priorityProgram.findUnique({ where: { id } });
    if (!row) {
      return null;
    }
    return {
      ...row,
      status: row.status as PriorityProgramStatus,
    };
  }

  public async findBySlug(slug: string): Promise<PriorityProgramRecord | null> {
    const row = await this.prisma.priorityProgram.findUnique({
      where: { slug },
    });
    if (!row) {
      return null;
    }
    return {
      ...row,
      status: row.status as PriorityProgramStatus,
    };
  }

  public async upsert(
    data: UpsertPriorityProgramData,
  ): Promise<PriorityProgramRecord> {
    const jsonPayload =
      data.descriptionJson !== undefined
        ? {
            descriptionJson:
              data.descriptionJson as unknown as Prisma.InputJsonValue,
          }
        : {};

    if (data.id) {
      const updated = await this.prisma.priorityProgram.update({
        where: { id: data.id },
        data: {
          title: data.title,
          slug: data.slug,
          summary: data.summary,
          ...jsonPayload,
          status: data.status,
          progressPercent: data.progressPercent,
          targetDistrict: data.targetDistrict,
          coverImageUrl: data.coverImageUrl ?? null,
          coverImageAlt: data.coverImageAlt ?? null,
          sortOrder: data.sortOrder,
          isPublished: data.isPublished,
        },
      });
      return {
        ...updated,
        status: updated.status as PriorityProgramStatus,
      };
    }

    const created = await this.prisma.priorityProgram.create({
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        ...jsonPayload,
        status: data.status,
        progressPercent: data.progressPercent,
        targetDistrict: data.targetDistrict,
        coverImageUrl: data.coverImageUrl ?? null,
        coverImageAlt: data.coverImageAlt ?? null,
        sortOrder: data.sortOrder,
        isPublished: data.isPublished,
      },
    });
    return {
      ...created,
      status: created.status as PriorityProgramStatus,
    };
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.priorityProgram.delete({ where: { id } });
  }
}
