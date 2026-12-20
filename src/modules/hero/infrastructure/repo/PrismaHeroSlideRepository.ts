import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type {
  HeroSlideRecord,
  HeroSlideRepository,
  UpsertHeroSlideData,
} from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";

export class PrismaHeroSlideRepository implements HeroSlideRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async listAll(): Promise<readonly HeroSlideRecord[]> {
    return this.prisma.heroSlide.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  public async findById(id: string): Promise<HeroSlideRecord | null> {
    return this.prisma.heroSlide.findUnique({ where: { id } });
  }

  public async upsert(data: UpsertHeroSlideData): Promise<HeroSlideRecord> {
    if (data.id) {
      return this.prisma.heroSlide.update({
        where: { id: data.id },
        data: {
          title: data.title,
          subtitle: data.subtitle,
          imageUrl: data.imageUrl,
          imageAlt: data.imageAlt,
          ctaLabel: data.ctaLabel ?? null,
          ctaHref: data.ctaHref ?? null,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });
    }

    return this.prisma.heroSlide.create({
      data: {
        title: data.title,
        subtitle: data.subtitle,
        imageUrl: data.imageUrl,
        imageAlt: data.imageAlt,
        ctaLabel: data.ctaLabel ?? null,
        ctaHref: data.ctaHref ?? null,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.heroSlide.delete({ where: { id } });
  }
}
