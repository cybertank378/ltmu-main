import type { Prisma } from "@/generated/prisma/client";
import type { ContentFilter } from "@/modules/content/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/content/domain/types/ContentInclude";

export interface BuiltContentQuery {
  readonly where: Prisma.CmsPageWhereInput;
  readonly include: Prisma.CmsPageInclude | undefined;
  readonly skip: number;
  readonly take: number;
  readonly page: number;
  readonly limit: number;
}

export class ContentQueryBuilder {
  private readonly filter: ContentFilter;
  private readonly includeConfig?: ContentInclude;

  public constructor(filter: ContentFilter, includeConfig?: ContentInclude) {
    this.filter = filter;
    this.includeConfig = includeConfig;
  }

  public build(): BuiltContentQuery {
    const page = Math.max(1, Math.floor(this.filter.page ?? 1));
    const limit = Math.min(
      50,
      Math.max(1, Math.floor(this.filter.limit ?? 10)),
    );
    const skip = (page - 1) * limit;

    const where: Prisma.CmsPageWhereInput = {
      ...(this.filter.includeDeleted ? {} : { deletedAt: null }),
      ...(this.filter.locale ? { locale: this.filter.locale } : {}),
      ...(this.filter.status ? { status: this.filter.status } : {}),
      ...(this.filter.search && this.filter.search.trim().length > 0
        ? {
            OR: [
              {
                title: {
                  contains: this.filter.search.trim(),
                  mode: "insensitive",
                },
              },
              {
                slug: {
                  contains: this.filter.search.trim(),
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    };

    const include: Prisma.CmsPageInclude | undefined = this.includeConfig
      ?.sections
      ? {
          sections: {
            orderBy: { sortOrder: "asc" },
          },
        }
      : undefined;

    return {
      where,
      include,
      skip,
      take: limit,
      page,
      limit,
    };
  }
}
