import { z } from "zod";

export const financialTransactionFormSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z
    .string()
    .trim()
    .min(2, "Kategori transaksi wajib diisi.")
    .max(100),
  amount: z.coerce
    .number()
    .positive("Nominal transaksi harus lebih besar dari Rp 0."),
  description: z
    .string()
    .trim()
    .min(5, "Keterangan transaksi minimal 5 karakter.")
    .max(500),
  transactionDate: z.string().trim().min(1, "Tanggal transaksi wajib diisi."),
  receiptUrl: z.string().trim().optional(),
  receiptAlt: z.string().trim().max(160).optional(),
  referenceNo: z.string().trim().max(100).optional(),
});
