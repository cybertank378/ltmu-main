import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { LEGACY_CASHBOOK_REF_PREFIX } from "@/core/constants/finance";
import { PrismaClient } from "@/generated/prisma/client";
import { mapCashbookToLedgerEntry } from "@/modules/finance/domain/mappers/CashbookBridgeMapper";

const shouldApply = process.argv.includes("--apply");

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DIRECT_URL atau DATABASE_URL belum disetel.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const [legacyRows, existingRefs] = await Promise.all([
      prisma.financialTransaction.findMany({
        orderBy: [{ transactionDate: "asc" }, { createdAt: "asc" }],
      }),
      prisma.financeLedger.findMany({
        where: {
          qrisPaymentRef: {
            startsWith: LEGACY_CASHBOOK_REF_PREFIX,
          },
        },
        select: { qrisPaymentRef: true },
      }),
    ]);

    const existingSet = new Set(
      existingRefs
        .map((row) => row.qrisPaymentRef)
        .filter((ref): ref is string => ref !== null),
    );

    const pendingEntries = legacyRows
      .map((row) =>
        mapCashbookToLedgerEntry({
          id: row.id,
          type: row.type,
          category: row.category,
          amount: Number(row.amount),
          description: row.description,
          transactionDate: row.transactionDate,
          referenceNo: row.referenceNo,
          recordedById: row.recordedById,
        }),
      )
      .filter((entry) => !existingSet.has(entry.qrisPaymentRef ?? ""));

    const totalIn = pendingEntries
      .filter((entry) => entry.type === "IN")
      .reduce((acc, entry) => acc + entry.amount, 0);
    const totalOut = pendingEntries
      .filter((entry) => entry.type === "OUT")
      .reduce((acc, entry) => acc + entry.amount, 0);

    console.log(
      JSON.stringify(
        {
          mode: shouldApply ? "APPLY" : "DRY_RUN",
          totalLegacyRows: legacyRows.length,
          alreadySynced: legacyRows.length - pendingEntries.length,
          toMigrate: pendingEntries.length,
          pendingTotalIn: totalIn,
          pendingTotalOut: totalOut,
        },
        null,
        2,
      ),
    );

    if (!shouldApply || pendingEntries.length === 0) {
      return;
    }

    await prisma.$transaction(async (tx) => {
      for (const entry of pendingEntries) {
        await tx.financeLedger.create({
          data: {
            masjidId: entry.masjidId,
            walletType: entry.walletType,
            type: entry.type,
            amount: entry.amount,
            category: entry.category,
            description: entry.description,
            proofDocId: entry.proofDocId,
            qrisPaymentRef: entry.qrisPaymentRef ?? null,
            recordedByUserId: entry.recordedByUserId,
            transactionDate: entry.transactionDate,
          },
        });
      }
    });

    console.log(`Berhasil memigrasikan ${pendingEntries.length} transaksi.`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Gagal menjalankan backfill cashbook -> finance:", error);
  process.exit(1);
});
