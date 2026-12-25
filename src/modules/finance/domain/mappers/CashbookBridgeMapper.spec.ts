import { describe, expect, it } from "vitest";
import { CENTRAL_MASJID_ID } from "@/core/constants/finance";
import { mapCashbookToLedgerEntry } from "@/modules/finance/domain/mappers/CashbookBridgeMapper";

describe("CashbookBridgeMapper", () => {
  it("memetakan transaksi INCOME menjadi IN dengan idempotency key legacy", () => {
    const txDate = new Date("2026-12-25T05:00:00.000Z");
    const result = mapCashbookToLedgerEntry({
      id: "tx-abc-123",
      type: "INCOME",
      category: "Infaq Jumat",
      amount: 250000,
      description: "Kotak infaq shalat Jumat",
      transactionDate: txDate,
      referenceNo: "KW-2026-001",
      recordedById: "user-admin-1",
    });

    expect(result).toEqual({
      masjidId: CENTRAL_MASJID_ID,
      walletType: "OPERASIONAL",
      type: "IN",
      amount: 250000,
      category: "Infaq Jumat",
      description: "Kotak infaq shalat Jumat [Ref: KW-2026-001]",
      proofDocId: null,
      qrisPaymentRef: "legacy-cashbook:tx-abc-123",
      recordedByUserId: "user-admin-1",
      transactionDate: txDate,
    });
  });

  it("memetakan transaksi EXPENSE menjadi OUT tanpa suffix referensi bila kosong", () => {
    const txDate = new Date("2026-12-25T06:00:00.000Z");
    const result = mapCashbookToLedgerEntry({
      id: "tx-xyz-789",
      type: "EXPENSE",
      category: "Operasional",
      amount: 75000,
      description: "Pembelian perlengkapan kebersihan",
      transactionDate: txDate,
      referenceNo: null,
      recordedById: "user-admin-1",
    });

    expect(result.type).toBe("OUT");
    expect(result.description).toBe("Pembelian perlengkapan kebersihan");
    expect(result.qrisPaymentRef).toBe("legacy-cashbook:tx-xyz-789");
  });
});
