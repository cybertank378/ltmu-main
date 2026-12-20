import { z } from "zod";

export const campaignFormSchema = z.object({
  id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(5, "Judul kampanye minimal 5 karakter.")
    .max(160),
  slug: z.string().trim().max(100).optional(),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(500),
  targetAmount: z.coerce
    .number()
    .positive("Target dana harus lebih besar dari Rp 0."),
  startDate: z.string().trim().min(1, "Tanggal mulai wajib diisi."),
  endDate: z.string().trim().min(1, "Batas waktu kampanye wajib diisi."),
  coverImageUrl: z.string().trim().optional(),
  coverImageAlt: z.string().trim().max(160).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "COMPLETED", "CLOSED"]).default("ACTIVE"),
});

export const donationFormSchema = z.object({
  campaignId: z.string().trim().min(1, "Kampanye wajib dipilih."),
  donorName: z.string().trim().max(120).default("Hamba Allah"),
  isAnonymous: z.boolean().default(false),
  donorEmail: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .optional()
    .or(z.literal("")),
  donorPhone: z.string().trim().max(24).optional(),
  amount: z.coerce.number().min(10_000, "Minimal donasi adalah Rp 10.000."),
  prayer: z.string().trim().max(400).optional(),
  paymentRef: z.string().trim().max(200).optional(),
});
