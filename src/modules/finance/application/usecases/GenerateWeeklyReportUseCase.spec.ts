import { describe, expect, it, vi } from "vitest";
import { UTF8_BOM } from "@/core/utils/CsvExportAdapter";
import { GenerateWeeklyReportUseCase } from "@/modules/finance/application/usecases/GenerateWeeklyReportUseCase";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("GenerateWeeklyReportUseCase", () => {
  it("should export weekly kas transparency report in UTF-8 BOM CSV format and log audit trail", async () => {
    // Arrange
    const repository: FinanceRepository = {
      createEntry: vi.fn(),
      findByQrisRef: vi.fn(),
      getWalletBalances: vi.fn(),
      listEntriesByPeriod: vi.fn().mockResolvedValue([
        {
          id: "ldg-1",
          masjidId: "masjid-a",
          walletType: "OPERASIONAL",
          type: "IN",
          amount: 5000000,
          category: "Infak Jumat",
          description: "Pekan 1",
          proofDocId: null,
          qrisPaymentRef: null,
          recordedByUserId: "usr-a",
          transactionDate: "2026-12-11T06:00:00.000Z",
          createdAt: "2026-12-11T07:00:00.000Z",
        },
        {
          id: "ldg-2",
          masjidId: "masjid-a",
          walletType: "OPERASIONAL",
          type: "OUT",
          amount: 1200000,
          category: "Listrik & Air",
          description: "Tagihan Desember",
          proofDocId: "doc-pln",
          qrisPaymentRef: null,
          recordedByUserId: "usr-a",
          transactionDate: "2026-12-12T06:00:00.000Z",
          createdAt: "2026-12-12T07:00:00.000Z",
        },
      ]),
    };
    const auditLogger: AuditLoggerPort = {
      record: vi.fn().mockResolvedValue(undefined),
    };
    const actor: AuthenticatedActor = {
      userId: "usr-a",
      role: "BendaharaMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new GenerateWeeklyReportUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor,
      payload: {
        masjidId: "masjid-a",
        periodStart: "2026-12-07T00:00:00.000Z",
        periodEnd: "2026-12-14T23:59:59.000Z",
        format: "csv",
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    const report = result.getValue();
    expect(report.totalIn).toBe(5000000);
    expect(report.totalOut).toBe(1200000);
    expect(report.netChange).toBe(3800000);
    expect(report.csvContent?.startsWith(UTF8_BOM)).toBe(true);
    expect(auditLogger.record).toHaveBeenCalledOnce();
  });
});
