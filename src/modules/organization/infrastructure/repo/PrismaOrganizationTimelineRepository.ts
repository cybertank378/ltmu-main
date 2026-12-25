import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { DEFAULT_ORGANIZATION_TIMELINE } from "@/modules/organization/domain/constants/defaultOrganizationTimeline";
import type {
  OrganizationTimelineRecord,
  OrganizationTimelineRepository,
  UpsertOrganizationTimelineData,
} from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";

export class PrismaOrganizationTimelineRepository
  implements OrganizationTimelineRepository
{
  private readonly prisma: PrismaClient;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  public async listAll(): Promise<readonly OrganizationTimelineRecord[]> {
    return this.prisma.organizationTimeline.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  }

  public async findById(
    id: string,
  ): Promise<OrganizationTimelineRecord | null> {
    return this.prisma.organizationTimeline.findUnique({ where: { id } });
  }

  public async upsert(
    data: UpsertOrganizationTimelineData,
  ): Promise<OrganizationTimelineRecord> {
    if (data.id) {
      return this.prisma.organizationTimeline.update({
        where: { id: data.id },
        data: {
          yearLabel: data.yearLabel,
          title: data.title,
          description: data.description,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });
    }

    return this.prisma.organizationTimeline.create({
      data: {
        yearLabel: data.yearLabel,
        title: data.title,
        description: data.description,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.organizationTimeline.delete({ where: { id } });
  }

  public async seedDefaultsIfEmpty(): Promise<
    readonly OrganizationTimelineRecord[]
  > {
    return this.prisma.$transaction(async (tx) => {
      const existingCount = await tx.organizationTimeline.count();
      if (existingCount === 0) {
        await tx.organizationTimeline.createMany({
          data: DEFAULT_ORGANIZATION_TIMELINE.map((item) => ({
            yearLabel: item.yearLabel,
            title: item.title,
            description: item.description,
            sortOrder: item.sortOrder,
            isActive: item.isActive,
          })),
        });
      }
      return tx.organizationTimeline.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
    });
  }
}
