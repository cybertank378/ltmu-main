import { describe, expect, it, vi } from "vitest";
import { RecordTransactionUseCase } from "@/modules/finance/application/usecases/RecordTransactionUseCase";
import type { FinanceRepository } from "@/modules/finance/domain/interfaces/FinanceRepository";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

function createMocks() {
  const repository: FinanceRepository = {
    createEntry: vi.fn(),
    findByQrisRef: vi.fn(),
    getWalletBalances: vi.fn(),
    listEntriesByPeriod: vi.fn(),
  };
  const auditLogger: AuditLoggerPort = {
    record: vi.fn().mockResolvedValue(undefined),
  };
  return { repository, auditLogger };
}

describe("RecordTransactionUseCase", () => {
  it("should record multi-wallet transaction and write immutable AuditLog for same masjid", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    const actor: AuthenticatedActor = {
      userId: "usr-bendahara-a",
      role: "BendaharaMasjid",
      masjidId: "masjid-a",
      ipAddress: "10.1.1.5",
    };
    vi.mocked(repository.createEntry).mockResolvedValue({
      id: "ldg-01",
      masjidId: "masjid-a",
      walletType: "OPERASIONAL",
      type: "IN",
      amount: 3500000,
      category: "Infak Jumat",
      description: "Kotak amal sholat Jumat pekan ke-2",
      proofDocId: "doc-nota-01",
      qrisPaymentRef: null,
      recordedByUserId: "usr-bendahara-a",
      transactionDate: "2026-12-14T05:00:00.000Z",
      createdAt: "2026-12-14T06:00:00.000Z",
    });
    const useCase = new RecordTransactionUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor,
      payload: {
        masjidId: "masjid-a",
        walletType: "OPERASIONAL",
        type: "IN",
        amount: 3500000,
        category: "Infak Jumat",
        description: "Kotak amal sholat Jumat pekan ke-2",
        proofDocId: "doc-nota-01",
        transactionDate: "2026-12-14T05:00:00.000Z",
      },
    });

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().walletType).toBe("OPERASIONAL");
    expect(auditLogger.record).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: "usr-bendahara-a",
        masjidId: "masjid-a",
        action: "FINANCE_LEDGER_RECORDED",
        resource: "FinanceLedger",
        resourceId: "ldg-01",
      }),
    );
  });

  it("should return 403 Forbidden when Pengurus Masjid A attempts to record transaction for Masjid B", async () => {
    // Arrange
    const { repository, auditLogger } = createMocks();
    const actorMasjidA: AuthenticatedActor = {
      userId: "usr-a",
      role: "PengurusMasjid",
      masjidId: "masjid-a",
    };
    const useCase = new RecordTransactionUseCase(repository, auditLogger);

    // Act
    const result = await useCase.execute({
      actor: actorMasjidA,
      payload: {
        masjidId: "masjid-b",
        walletType: "YATIM",
        type: "OUT",
        amount: 1000000,
        category: "Santunan Yatim",
        transactionDate: "2026-12-14T05:00:00.000Z",
      },
    });

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("FORBIDDEN");
    expect(result.getError().statusCode).toBe(403);
    expect(repository.createEntry).not.toHaveBeenCalled();
    expect(auditLogger.record).not.toHaveBeenCalled();
  });
});
