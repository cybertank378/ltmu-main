import { describe, expect, it } from "vitest";
import { Result } from "@/core/base/Result";

describe("Result", () => {
  it("should hold value and report isSuccess when created with Result.ok", () => {
    // Arrange
    const payload = { id: "1", title: "Masjid Raya Al-A'zhom" };

    // Act
    const result = Result.ok(payload);

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.isFailure).toBe(false);
    expect(result.getValue()).toEqual(payload);
    expect(() => result.getError()).toThrow();
  });

  it("should hold error and report isFailure when created with Result.fail", () => {
    // Arrange
    const error = {
      code: "NOT_FOUND",
      message: "Data tidak ditemukan.",
      statusCode: 404,
    };

    // Act
    const result = Result.fail(error);

    // Assert
    expect(result.isSuccess).toBe(false);
    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual(error);
    expect(() => result.getValue()).toThrow();
  });
});
