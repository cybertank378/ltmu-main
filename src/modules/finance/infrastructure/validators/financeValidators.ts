import { z } from "zod";

export const walletTypeSchema = z.enum([
  "OPERASIONAL",
  "PEMBANGUNAN",
  "YATIM",
  "SOSIAL",
]);

export const ledgerEntryTypeSchema = z.enum(["IN", "OUT"]);

export const recordTransactionSchema = z.object({
  masjidId: z.string().trim().min(1, "ID masjid wajib diisi."),
  walletType: walletTypeSchema,
  type: ledgerEntryTypeSchema,
  amount: z.number().positive("Nominal transaksi harus lebih dari 0."),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
  description: z.string().trim().max(500).optional(),
  proofDocId: z.string().trim().nullable().optional(),
  transactionDate: z.string().trim().min(1, "Tanggal transaksi wajib diisi."),
});

export const weeklyReportQuerySchema = z.object({
  masjidId: z.string().trim().min(1),
  periodStart: z.string().trim().min(1),
  periodEnd: z.string().trim().min(1),
  format: z.enum(["json", "csv", "html"]).default("json"),
});

export const qrisWebhookSchema = z.object({
  masjidId: z.string().trim().min(1),
  walletType: walletTypeSchema.default("OPERASIONAL"),
  qrisPaymentRef: z.string().trim().min(3),
  amount: z.number().positive(),
  payerName: z.string().trim().max(120).optional(),
});
