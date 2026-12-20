import { describe, expect, it } from "vitest";
import {
  recordTransactionSchema,
  weeklyReportQuerySchema,
} from "@/modules/finance/infrastructure/validators/financeValidators";

describe("Finance multi-wallet Zod validators", () => {
  it("should accept official wallet types and valid ledger entry payload", () => {
    // Arrange
    const payload = {
      masjidId: "msj-001",
      walletType: "OPERASIONAL",
      type: "IN",
      amount: 250_000,
      category: "Infaq Jumat",
      description: "Kotak amal shalat Jumat",
      transactionDate: "2026-12-20T05:00:00.000Z",
    };

    // Act
    const result = recordTransactionSchema.safeParse(payload);

    // Assert
    expect(result.success).toBe(true);
  });

  it("should require periodStart and periodEnd for weeklyReportQuerySchema", () => {
    // Arrange
    const missingPeriod = { masjidId: "msj-001", format: "json" };
    const validQuery = {
      masjidId: "msj-001",
      periodStart: "2026-12-13",
      periodEnd: "2026-12-20",
      format: "csv",
    };

    // Act
    const invalidResult = weeklyReportQuerySchema.safeParse(missingPeriod);
    const validResult = weeklyReportQuerySchema.safeParse(validQuery);

    // Assert
    expect(invalidResult.success).toBe(false);
    expect(validResult.success).toBe(true);
  });
});
