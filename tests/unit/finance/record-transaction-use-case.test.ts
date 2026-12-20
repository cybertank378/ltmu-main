import { describe, expect, it, vi } from "vitest";
import { UnauthorizedRoleError } from "../../../src/core/errors/AuthError";
import { RecordAuditLogUseCase } from "../../../src/modules/audit/application/usecases/RecordAuditLogUseCase";
import type { AuditLogRepository } from "../../../src/modules/audit/domain/interfaces/AuditLogInterfaces";
import { RecordTransactionUseCase } from "../../../src/modules/cashbook/application/usecases/RecordTransactionUseCase";
import type {
  FinanceRepository,
  FinancialTransactionRecord,
} from "../../../src/modules/cashbook/domain/interfaces/CashbookInterfaces";

function createMocks() {
  const financeRepo: FinanceRepository = {
    listTransactions: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    deleteById: vi.fn(),
    getSummary: vi.fn(),
  };

  const auditRepo: AuditLogRepository = {
    create: vi.fn(),
    findById: vi.fn(),
    listRecent: vi.fn(),
    restoreSnapshot: vi.fn(),
  };

  return { financeRepo, auditRepo };
}

describe("RecordTransactionUseCase", () => {
  it("should allow ADMIN_LTMNU to record a financial transaction and write CREATE audit log", async () => {
    // Arrange
    const { financeRepo, auditRepo } = createMocks();
    const createdTx: FinancialTransactionRecord = {
      id: "tx-1",
      type: "EXPENSE",
      category: "Pengadaan Karpet",
      amount: 3_500_000,
      description: "Pembelian 10 roll karpet sajadah Masjid Al-Ikhlas",
      transactionDate: new Date("2026-06-05T00:00:00.000Z"),
      receiptUrl: "/uploads/receipts/karpet.webp",
      receiptAlt: "Struk pembelian karpet",
      referenceNo: "KW-2026-009",
      recordedById: "bendahara-1",
      createdAt: new Date("2026-06-05T00:00:00.000Z"),
    };
    vi.mocked(financeRepo.create).mockResolvedValue(createdTx);
    const useCase = new RecordTransactionUseCase(
      financeRepo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act
    const result = await useCase.execute({
      type: "EXPENSE",
      category: "Pengadaan Karpet",
      amount: 3_500_000,
      description: "Pembelian 10 roll karpet sajadah Masjid Al-Ikhlas",
      transactionDate: new Date("2026-06-05T00:00:00.000Z"),
      receiptUrl: "/uploads/receipts/karpet.webp",
      receiptAlt: "Struk pembelian karpet",
      referenceNo: "KW-2026-009",
      actorId: "bendahara-1",
      actorRole: "ADMIN_LTMNU",
    });

    // Assert
    expect(financeRepo.create).toHaveBeenCalledTimes(1);
    expect(auditRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: "bendahara-1",
        actorRole: "ADMIN_LTMNU",
        entityType: "FinancialTransaction",
        entityId: "tx-1",
        action: "CREATE",
      }),
    );
    expect(result.amount).toBe(3_500_000);
  });

  it("should reject non-official role attempting to record a financial transaction", async () => {
    // Arrange
    const { financeRepo, auditRepo } = createMocks();
    const useCase = new RecordTransactionUseCase(
      financeRepo,
      new RecordAuditLogUseCase(auditRepo),
    );

    // Act & Assert
    await expect(
      useCase.execute({
        type: "INCOME",
        category: "Infaq Operasional",
        amount: 500_000,
        description: "Pencatatan tidak sah",
        transactionDate: new Date("2026-06-05T00:00:00.000Z"),
        actorId: "guest-1",
        actorRole: "PUBLIC" as unknown as "ADMIN_LTMNU",
      }),
    ).rejects.toThrow(UnauthorizedRoleError);
    expect(financeRepo.create).not.toHaveBeenCalled();
    expect(auditRepo.create).not.toHaveBeenCalled();
  });
});
