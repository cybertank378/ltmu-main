import type { Prisma } from "@/generated/prisma/client";

export type PublicDirectoryMosqueType = "MASJID" | "MUSHOLA";

export interface PublicDirectoryWhereFilter {
  readonly districtCode?: string;
  readonly villageCode?: string;
  readonly type?: PublicDirectoryMosqueType;
  readonly search?: string;
}

export function buildDirectoryWhere(
  filter: PublicDirectoryWhereFilter,
): Prisma.MasjidDirectoryWhereInput {
  return {
    deletedAt: null,
    ...(filter.type ? { type: filter.type } : {}),
    ...(filter.districtCode ? { district: { code: filter.districtCode } } : {}),
    ...(filter.villageCode ? { village: { code: filter.villageCode } } : {}),
    ...(filter.search
      ? {
          OR: [
            { name: { contains: filter.search, mode: "insensitive" } },
            { address: { contains: filter.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}
