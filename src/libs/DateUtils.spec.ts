import { describe, expect, it } from "vitest";
import { formatDateJakarta, formatDateTimeJakarta } from "@/libs/DateUtils";

describe("DateUtils", () => {
  it("should format ISO timestamps deterministically in Asia/Jakarta timezone without hydration drift", () => {
    // Arrange
    const isoTimestamp = "2026-12-14T09:30:00.000Z";

    // Act
    const dateText = formatDateJakarta(isoTimestamp);
    const dateTimeText = formatDateTimeJakarta(isoTimestamp);

    // Assert
    expect(dateText).toContain("2026");
    expect(dateText).toContain("14");
    expect(dateTimeText).toContain("16.30 WIB");
  });

  it("should return '-' for null or invalid date inputs", () => {
    // Arrange
    const invalidInputs = [null, undefined, "not-a-date"];

    // Act
    const results = invalidInputs.map((value) => formatDateJakarta(value));

    // Assert
    expect(results).toEqual(["-", "-", "-"]);
  });
});
