import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/libs/prisma";
import {
  buildDirectoryWhere,
  type PublicDirectoryWhereFilter,
} from "@/modules/directory/domain/builders/PublicDirectoryQueryBuilder";

export class PublicPortalRepository {
  public async countDashboardSummary() {
    const [
      totalDistricts,
      totalVillages,
      totalMasjids,
      totalMusholas,
      totalPublishedArticles,
      totalFacilitiesMaster,
      totalIndicatorsMaster,
    ] = await Promise.all([
      prisma.district.count(),
      prisma.village.count(),
      prisma.masjidDirectory.count({
        where: { deletedAt: null, type: "MASJID" },
      }),
      prisma.masjidDirectory.count({
        where: { deletedAt: null, type: "MUSHOLA" },
      }),
      prisma.article.count({
        where: { deletedAt: null, status: "PUBLISHED" },
      }),
      prisma.facilityMaster.count(),
      prisma.indicatorMaster.count(),
    ]);

    return {
      totalDistricts,
      totalVillages,
      totalMasjids,
      totalMusholas,
      totalPublishedArticles,
      totalFacilitiesMaster,
      totalIndicatorsMaster,
    };
  }

  public async findDirectoryPaginated(
    filter: PublicDirectoryWhereFilter,
    skip: number,
    take: number,
  ) {
    const where = buildDirectoryWhere(
      filter,
    ) as Prisma.MasjidDirectoryWhereInput;
    const [records, totalItems] = await Promise.all([
      prisma.masjidDirectory.findMany({
        where,
        include: {
          district: { select: { name: true } },
          village: { select: { name: true } },
        },
        orderBy: [{ isPremium: "desc" }, { name: "asc" }],
        skip,
        take,
      }),
      prisma.masjidDirectory.count({ where }),
    ]);

    return { records, totalItems };
  }

  public async findDirectoryForExport(filter: PublicDirectoryWhereFilter) {
    const where = buildDirectoryWhere(
      filter,
    ) as Prisma.MasjidDirectoryWhereInput;
    return prisma.masjidDirectory.findMany({
      where,
      include: {
        district: { select: { name: true } },
        village: { select: { name: true } },
      },
      orderBy: [{ district: { name: "asc" } }, { name: "asc" }],
    });
  }

  public async findFeaturedArticles(take = 6) {
    return prisma.article.findMany({
      where: { deletedAt: null, status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take,
    });
  }
}
