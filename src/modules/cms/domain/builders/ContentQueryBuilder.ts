import type { ContentFilter } from "@/modules/cms/domain/types/ContentFilter";
import type { ContentInclude } from "@/modules/cms/domain/types/ContentInclude";

export interface ContentWhereClause {
  readonly deletedAt?: null;
  readonly locale?: "id" | "en";
  readonly status?: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  readonly OR?: readonly (
    | {
        readonly title: {
          readonly contains: string;
          readonly mode: "insensitive";
        };
      }
    | {
        readonly slug: {
          readonly contains: string;
          readonly mode: "insensitive";
        };
      }
  )[];
}

export interface ContentIncludeClause {
  readonly sections: {
    readonly orderBy: { readonly sortOrder: "asc" };
  };
}

export interface BuiltContentQuery {
  readonly where: ContentWhereClause;
  readonly include: ContentIncludeClause | undefined;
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
    const trimmedSearch = this.filter.search?.trim();

    const where: ContentWhereClause = {
      ...(this.filter.includeDeleted ? {} : { deletedAt: null }),
      ...(this.filter.locale ? { locale: this.filter.locale } : {}),
      ...(this.filter.status ? { status: this.filter.status } : {}),
      ...(trimmedSearch && trimmedSearch.length > 0
        ? {
            OR: [
              {
                title: {
                  contains: trimmedSearch,
                  mode: "insensitive",
                },
              },
              {
                slug: {
                  contains: trimmedSearch,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    };

    const include: ContentIncludeClause | undefined = this.includeConfig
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
