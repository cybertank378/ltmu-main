import {
  buildLegacyCashbookRef,
  CENTRAL_MASJID_ID,
} from "@/core/constants/finance";
import type { CreateLedgerEntryData } from "@/modules/finance/domain/interfaces/FinanceRepository";

export interface LegacyCashbookEntryInput {
  readonly id: string;
  readonly type: "INCOME" | "EXPENSE";
  readonly category: string;
  readonly amount: number;
  readonly description: string;
  readonly transactionDate: Date;
  readonly referenceNo: string | null;
  readonly recordedById: string;
}

export function mapCashbookToLedgerEntry(
  input: LegacyCashbookEntryInput,
): CreateLedgerEntryData {
  const trimmedRef = input.referenceNo?.trim();
  const baseDescription = input.description.trim();
  const description =
    trimmedRef && trimmedRef.length > 0
      ? `${baseDescription} [Ref: ${trimmedRef}]`
      : baseDescription;

  return {
    masjidId: CENTRAL_MASJID_ID,
    walletType: "OPERASIONAL",
    type: input.type === "INCOME" ? "IN" : "OUT",
    amount: input.amount,
    category: input.category,
    description: description.length > 0 ? description : null,
    proofDocId: null,
    qrisPaymentRef: buildLegacyCashbookRef(input.id),
    recordedByUserId: input.recordedById,
    transactionDate: input.transactionDate,
  };
}
