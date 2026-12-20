import { z } from "zod";

export const campaignTypeSchema = z.enum([
  "MONEY",
  "GOODS_OFFER",
  "GOODS_REQUEST",
]);

export const goodsConditionSchema = z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"]);

export const createCampaignItemSchema = z.object({
  itemName: z
    .string()
    .trim()
    .min(2, "Nama barang minimal 2 karakter.")
    .max(150),
  category: z.string().trim().min(2, "Kategori barang wajib diisi.").max(80),
  condition: goodsConditionSchema.default("GOOD"),
  qtyTotal: z.number().int().positive("Jumlah barang harus lebih dari 0."),
  unit: z.string().trim().min(1, "Satuan wajib diisi.").max(30),
  documentId: z.string().trim().nullable().optional(),
  sourceAssetId: z.string().trim().nullable().optional(),
});

export const createCampaignSchema = z.object({
  type: campaignTypeSchema,
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(180),
  slug: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter."),
  masjidId: z.string().trim().min(1, "ID masjid wajib diisi."),
  targetAmount: z.number().nonnegative().optional(),
  items: z.array(createCampaignItemSchema).optional(),
});

export const submitGoodsClaimSchema = z.object({
  campaignItemId: z.string().trim().min(1, "ID barang hibah wajib diisi."),
  requesterMasjidId: z.string().trim().min(1, "ID masjid pemohon wajib diisi."),
  qtyRequested: z.number().int().positive("Jumlah klaim minimal 1."),
  notes: z.string().trim().max(500).optional(),
});

export const approveGoodsClaimSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"]),
});

export const confirmHandoverSchema = z.object({
  proofStoragePath: z
    .string()
    .trim()
    .min(3, "Path bukti serah terima wajib diisi."),
  proofFileName: z.string().trim().min(3, "Nama file bukti wajib diisi."),
  proofMimeType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ]),
});

export const paymentWebhookPayloadSchema = z.object({
  paymentRef: z.string().trim().min(3),
  amount: z.number().positive(),
  status: z.enum(["PENDING", "PAID", "FAILED", "EXPIRED"]),
});
