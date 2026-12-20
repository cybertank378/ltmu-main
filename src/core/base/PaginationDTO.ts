export interface PaginationQuery {
  readonly page: number;
  readonly limit: number;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
}

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly meta: PaginationMeta;
}

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export function normalizePaginationQuery(input?: {
  page?: number;
  limit?: number;
}): PaginationQuery {
  const rawPage = input?.page ?? DEFAULT_PAGE;
  const rawLimit = input?.limit ?? DEFAULT_LIMIT;

  const page =
    Number.isFinite(rawPage) && rawPage >= 1
      ? Math.floor(rawPage)
      : DEFAULT_PAGE;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), MAX_LIMIT)
      : DEFAULT_LIMIT;

  return { page, limit };
}

export function calculatePaginationOffset(query: PaginationQuery): number {
  return (query.page - 1) * query.limit;
}

export function buildPaginationMeta(
  query: PaginationQuery,
  totalItems: number,
): PaginationMeta {
  const safeTotal = Math.max(0, Math.floor(totalItems));
  const totalPages = safeTotal === 0 ? 0 : Math.ceil(safeTotal / query.limit);

  return {
    page: query.page,
    limit: query.limit,
    totalItems: safeTotal,
    totalPages,
    hasNextPage: query.page < totalPages,
    hasPreviousPage: query.page > 1 && totalPages > 0,
  };
}
