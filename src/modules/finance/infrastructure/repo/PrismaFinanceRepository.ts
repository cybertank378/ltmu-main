import type { FinanceLedger, PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/libs/prisma";
import {
  type FinanceLedgerDTO,
  WALLET_TYPES,
  type WalletBalanceDTO,
} from "@/modules/finance/domain/dto/FinanceDTO";
import type {
  CreateLedgerEntryData,
  FinanceRepository,
} from "@/modules/finance/domain/interfaces/FinanceRepository";

function mapLedger(record: FinanceLedger): FinanceLedgerDTO {
  return {
    id: record.id,
    masjidId: record.masjidId,
    walletType: record.walletType,
    type: record.type,
    amount: Number(record.amount),
    category: record.category,
    description: record.description,
    proofDocId: record.proofDocId,
    qrisPaymentRef: record.qrisPaymentRef,
    recordedByUserId: record.recordedByUserId,
    transactionDate: record.transactionDate.toISOString(),
    createdAt: record.createdAt.toISOString(),
  };
}

export class PrismaFinanceRepository implements FinanceRepository {
  private readonly prisma: PrismaClient;

  public constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  public async createEntry(
    data: CreateLedgerEntryData,
  ): Promise<FinanceLedgerDTO> {
    const created = await this.prisma.financeLedger.create({
      data: {
        masjidId: data.masjidId,
        walletType: data.walletType,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        proofDocId: data.proofDocId,
        qrisPaymentRef: data.qrisPaymentRef ?? null,
        recordedByUserId: data.recordedByUserId,
        transactionDate: data.transactionDate,
      },
    });
    return mapLedger(created);
  }

  public async findByQrisRef(
    qrisPaymentRef: string,
  ): Promise<FinanceLedgerDTO | null> {
    const found = await this.prisma.financeLedger.findUnique({
      where: { qrisPaymentRef },
    });
    return found ? mapLedger(found) : null;
  }

  public async getWalletBalances(
    masjidId: string,
  ): Promise<readonly WalletBalanceDTO[]> {
    const grouped = await this.prisma.financeLedger.groupBy({
      by: ["walletType", "type"],
      where: { masjidId },
      _sum: { amount: true },
    });

    return WALLET_TYPES.map((walletType) => {
      const totalIn = Number(
        grouped.find(
          (row) => row.walletType === walletType && row.type === "IN",
        )?._sum.amount ?? 0,
      );
      const totalOut = Number(
        grouped.find(
          (row) => row.walletType === walletType && row.type === "OUT",
        )?._sum.amount ?? 0,
      );
      return {
        walletType,
        totalIn,
        totalOut,
        balance: totalIn - totalOut,
      };
    });
  }

  public async listEntriesByPeriod(
    masjidId: string,
    periodStart: Date,
    periodEnd: Date,
  ): Promise<readonly FinanceLedgerDTO[]> {
    const records = await this.prisma.financeLedger.findMany({
      where: {
        masjidId,
        transactionDate: {
          gte: periodStart,
          lte: periodEnd,
        },
      },
      orderBy: [{ transactionDate: "asc" }, { createdAt: "asc" }],
    });
    return records.map(mapLedger);
  }
}
