import { describe, expect, it } from "vitest";
import {
  buildPaginationMeta,
  calculatePaginationOffset,
  MAX_LIMIT,
  normalizePaginationQuery,
} from "@/core/base/PaginationDTO";

describe("PaginationDTO", () => {
  it("should normalize invalid page and clamp limit to MAX_LIMIT", () => {
    // Arrange
    const rawQuery = { page: -2, limit: 500 };

    // Act
    const normalized = normalizePaginationQuery(rawQuery);
    const offset = calculatePaginationOffset(normalized);

    // Assert
    expect(normalized).toEqual({ page: 1, limit: MAX_LIMIT });
    expect(offset).toBe(0);
  });

  it("should build accurate pagination metadata for multi-page results", () => {
    // Arrange
    const query = normalizePaginationQuery({ page: 2, limit: 10 });

    // Act
    const meta = buildPaginationMeta(query, 35);

    // Assert
    expect(meta).toEqual({
      page: 2,
      limit: 10,
      totalItems: 35,
      totalPages: 4,
      hasNextPage: true,
      hasPreviousPage: true,
    });
  });
});
