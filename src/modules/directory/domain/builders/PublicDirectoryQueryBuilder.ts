export type PublicDirectoryMosqueType = "MASJID" | "MUSHOLA";

export interface PublicDirectoryWhereFilter {
  readonly districtCode?: string;
  readonly villageCode?: string;
  readonly type?: PublicDirectoryMosqueType;
  readonly search?: string;
}

export interface PublicDirectoryWhereClause {
  readonly deletedAt: null;
  readonly type?: PublicDirectoryMosqueType;
  readonly district?: { readonly code: string };
  readonly village?: { readonly code: string };
  readonly OR?: readonly (
    | {
        readonly name: {
          readonly contains: string;
          readonly mode: "insensitive";
        };
      }
    | {
        readonly address: {
          readonly contains: string;
          readonly mode: "insensitive";
        };
      }
  )[];
}

export function buildDirectoryWhere(
  filter: PublicDirectoryWhereFilter,
): PublicDirectoryWhereClause {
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
