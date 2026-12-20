import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  TakmirDigitalSectionRecord,
  TakmirDigitalSectionRepository,
  UpdateTakmirDigitalSectionData,
} from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";

export class PrismaTakmirDigitalSectionRepository
  implements TakmirDigitalSectionRepository
{
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async getDefault(): Promise<TakmirDigitalSectionRecord | null> {
    return await this.prisma.takmirDigitalSection.findUnique({
      where: { id: "default" },
    });
  }

  public async upsertDefault(
    data: UpdateTakmirDigitalSectionData,
  ): Promise<TakmirDigitalSectionRecord> {
    return await this.prisma.takmirDigitalSection.upsert({
      where: { id: "default" },
      update: {
        title: data.title,
        tagline: data.tagline,
        description: data.description,
        badgeTitle: data.badgeTitle,
        badgeSubtitle: data.badgeSubtitle,
        ctaLabel: data.ctaLabel,
        ctaHref: data.ctaHref,
        imageUrl: data.imageUrl ?? null,
        imageAlt: data.imageAlt ?? null,
        isPublished: data.isPublished,
        updatedById: data.updatedById ?? null,
      },
      create: {
        id: "default",
        title: data.title,
        tagline: data.tagline,
        description: data.description,
        badgeTitle: data.badgeTitle,
        badgeSubtitle: data.badgeSubtitle,
        ctaLabel: data.ctaLabel,
        ctaHref: data.ctaHref,
        imageUrl: data.imageUrl ?? null,
        imageAlt: data.imageAlt ?? null,
        isPublished: data.isPublished,
        updatedById: data.updatedById ?? null,
      },
    });
  }
}
