import { buildLegacyCashbookRef } from "@/core/constants/finance";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { resolveLocalUserId } from "@/libs/resolveLocalUserId";
import type {
  CreateFinancialTransactionData,
  FinanceRepository,
  FinanceTransactionType,
  FinancialSummaryKPI,
  FinancialTransactionRecord,
} from "@/modules/cashbook/domain/interfaces/CashbookInterfaces";
import { mapCashbookToLedgerEntry } from "@/modules/finance/domain/mappers/CashbookBridgeMapper";

function mapTransaction(row: {
  id: string;
  type: string;
  category: string;
  amount: unknown;
  description: string;
  transactionDate: Date;
  receiptUrl: string | null;
  receiptAlt: string | null;
  referenceNo: string | null;
  recordedById: string;
  createdAt: Date;
}): FinancialTransactionRecord {
  return {
    id: row.id,
    type: row.type as FinanceTransactionType,
    category: row.category,
    amount: Number(row.amount),
    description: row.description,
    transactionDate: row.transactionDate,
    receiptUrl: row.receiptUrl,
    receiptAlt: row.receiptAlt,
    referenceNo: row.referenceNo,
    recordedById: row.recordedById,
    createdAt: row.createdAt,
  };
}

export class PrismaFinanceRepository implements FinanceRepository {
  private readonly prisma: PrismaClient;

  public constructor(prisma: PrismaClient = defaultPrisma) {
    this.prisma = prisma;
  }

  public async listTransactions(
    limit = 100,
  ): Promise<readonly FinancialTransactionRecord[]> {
    const rows = await this.prisma.financialTransaction.findMany({
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
    return rows.map(mapTransaction);
  }

  public async findById(
    id: string,
  ): Promise<FinancialTransactionRecord | null> {
    const row = await this.prisma.financialTransaction.findUnique({
      where: { id },
    });
    return row ? mapTransaction(row) : null;
  }

  public async create(
    data: CreateFinancialTransactionData,
  ): Promise<FinancialTransactionRecord> {
    const row = await this.prisma.$transaction(async (tx) => {
      const recordedById = await resolveLocalUserId(tx, data.recordedById);
      const created = await tx.financialTransaction.create({
        data: {
          type: data.type,
          category: data.category,
          amount: data.amount,
          description: data.description,
          transactionDate: data.transactionDate,
          receiptUrl: data.receiptUrl ?? null,
          receiptAlt: data.receiptAlt ?? null,
          referenceNo: data.referenceNo ?? null,
          recordedById,
        },
      });

      const ledgerEntry = mapCashbookToLedgerEntry({
        id: created.id,
        type: created.type,
        category: created.category,
        amount: Number(created.amount),
        description: created.description,
        transactionDate: created.transactionDate,
        referenceNo: created.referenceNo,
        recordedById: created.recordedById,
      });

      await tx.financeLedger.create({
        data: {
          masjidId: ledgerEntry.masjidId,
          walletType: ledgerEntry.walletType,
          type: ledgerEntry.type,
          amount: ledgerEntry.amount,
          category: ledgerEntry.category,
          description: ledgerEntry.description,
          proofDocId: ledgerEntry.proofDocId,
          qrisPaymentRef: ledgerEntry.qrisPaymentRef ?? null,
          recordedByUserId: ledgerEntry.recordedByUserId,
          transactionDate: ledgerEntry.transactionDate,
        },
      });

      return created;
    });
    return mapTransaction(row);
  }

  public async deleteById(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.financeLedger.deleteMany({
        where: { qrisPaymentRef: buildLegacyCashbookRef(id) },
      });
      await tx.financialTransaction.delete({ where: { id } });
    });
  }

  public async getSummary(): Promise<FinancialSummaryKPI> {
    const [incomeAgg, expenseAgg] = await Promise.all([
      this.prisma.financialTransaction.aggregate({
        where: { type: "INCOME" },
        _sum: { amount: true },
      }),
      this.prisma.financialTransaction.aggregate({
        where: { type: "EXPENSE" },
        _sum: { amount: true },
      }),
    ]);

    const totalIncome = Number(incomeAgg._sum.amount ?? 0);
    const totalExpense = Number(expenseAgg._sum.amount ?? 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    };
  }
}
