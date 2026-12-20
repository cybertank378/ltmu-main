import { z } from "zod";

export const priorityProgramFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Judul program minimal 3 karakter.").max(160),
  slug: z.string().trim().max(100).optional(),
  summary: z
    .string()
    .trim()
    .min(10, "Ringkasan program minimal 10 karakter.")
    .max(500),
  status: z.enum(["ONGOING", "UPCOMING", "COMPLETED"]).default("ONGOING"),
  progressPercent: z.coerce
    .number()
    .min(0, "Progres minimal 0%.")
    .max(100, "Progres maksimal 100%.")
    .default(0),
  targetDistrict: z
    .string()
    .trim()
    .min(2, "Target wilayah/kecamatan wajib diisi.")
    .max(120),
  coverImageUrl: z.string().trim().optional(),
  coverImageAlt: z.string().trim().max(160).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const activityScheduleFormSchema = z.object({
  id: z.string().optional(),
  programId: z.string().trim().optional(),
  title: z.string().trim().min(3, "Nama kegiatan minimal 3 karakter.").max(160),
  description: z.string().trim().max(500).optional(),
  frequency: z.enum(["DAILY", "MONTHLY"]).default("DAILY"),
  districtName: z.string().trim().min(2, "Kecamatan wajib dipilih.").max(80),
  location: z
    .string()
    .trim()
    .min(3, "Lokasi masjid/tempat wajib diisi.")
    .max(180),
  startDate: z.string().trim().min(1, "Tanggal mulai wajib diisi."),
  timeLabel: z
    .string()
    .trim()
    .min(3, "Waktu kegiatan wajib diisi (mis. 08:00 - 11:00 WIB).")
    .max(80),
  coverImageUrl: z.string().trim().optional(),
  coverImageAlt: z.string().trim().max(160).optional(),
  isActive: z.boolean().default(true),
});
