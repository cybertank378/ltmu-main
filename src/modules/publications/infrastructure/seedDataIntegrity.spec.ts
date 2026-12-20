import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function readCsvLines(filename: string): string[] {
  const fullPath = path.join(process.cwd(), "prisma", "seed", "data", filename);
  return readFileSync(fullPath, "utf-8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(1);
}

describe("Kota Tangerang Seed Data Integrity", () => {
  it("should contain exactly 13 districts, 104 villages, 56 facilities, and 28 indicators", () => {
    // Arrange
    const districtLines = readCsvLines("districts.csv");
    const villageLines = readCsvLines("villages.csv");
    const facilityLines = readCsvLines("facilities.csv");
    const indicatorLines = readCsvLines("indicators.csv");

    // Act
    const districtCodes = new Set(
      districtLines.map((line) => line.split(",")[0]),
    );
    const allVillagesHaveValidDistrict = villageLines.every((line) =>
      districtCodes.has(line.split(",")[1]),
    );

    // Assert
    expect(districtLines).toHaveLength(13);
    expect(villageLines).toHaveLength(104);
    expect(facilityLines).toHaveLength(56);
    expect(indicatorLines).toHaveLength(28);
    expect(allVillagesHaveValidDistrict).toBe(true);
  });
});
