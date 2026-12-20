import { describe, expect, it } from "vitest";
import {
  calculateZakatFitrah,
  calculateZakatMal,
} from "@/modules/ziswaf/domain/zakatCalculator";

describe("zakatCalculator", () => {
  it("should calculate Zakat Fitrah rice weight and money equivalent accurately", () => {
    // Arrange
    const familyMembers = 4;
    const ricePricePerKg = 15000;

    // Act
    const result = calculateZakatFitrah(familyMembers, ricePricePerKg);

    // Assert
    expect(result.riceKgTotal).toBe(10);
    expect(result.moneyEquivalentIdr).toBe(150000);
  });

  it("should calculate 2.5% Zakat Mal only when net wealth meets 85g gold nisab", () => {
    // Arrange
    const goldPricePerGram = 1500000; // nisab = 127,500,000

    // Act
    const aboveNisab = calculateZakatMal(200000000, 20000000, goldPricePerGram);
    const belowNisab = calculateZakatMal(50000000, 0, goldPricePerGram);

    // Assert
    expect(aboveNisab.isObligated).toBe(true);
    expect(aboveNisab.zakatDueIdr).toBe(4500000);
    expect(belowNisab.isObligated).toBe(false);
    expect(belowNisab.zakatDueIdr).toBe(0);
  });
});
