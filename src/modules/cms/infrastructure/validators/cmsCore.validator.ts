import { z } from "zod";

export const heroSlideFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Judul slide minimal 3 karakter.").max(140),
  subtitle: z.string().trim().min(5, "Subjudul minimal 5 karakter.").max(320),
  imageUrl: z.string().trim().min(1, "URL gambar WebP wajib diisi."),
  imageAlt: z.string().trim().min(3, "Alt text gambar wajib diisi.").max(160),
  ctaLabel: z.string().trim().max(60).optional(),
  ctaHref: z.string().trim().max(240).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const orgProfileFormSchema = z.object({
  name: z.string().trim().min(3, "Nama lembaga wajib diisi.").max(140),
  tagline: z.string().trim().max(240).optional(),
  vision: z.string().trim().min(10, "Visi minimal 10 karakter."),
  missionsText: z.string().trim().min(5, "Minimal satu poin misi wajib diisi."),
  strategicGoalsText: z.string().trim().optional(),
  skNumber: z.string().trim().min(3, "Nomor SK wajib diisi.").max(160),
  secretariatAddress: z
    .string()
    .trim()
    .min(10, "Alamat sekretariat wajib diisi."),
  mapsExternalUrl: z.string().trim().url().optional().or(z.literal("")),
  email: z.string().trim().email("Format email tidak valid."),
  phone: z.string().trim().min(6, "Nomor telepon tidak valid.").max(40),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp tidak valid.")
    .max(24),
});

export const boardMemberFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3, "Nama pengurus wajib diisi.").max(120),
  position: z.string().trim().min(2, "Jabatan wajib diisi.").max(120),
  division: z.string().trim().min(2, "Divisi wajib diisi.").max(80),
  photoUrl: z.string().trim().optional(),
  photoAlt: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const siteSettingFormSchema = z.object({
  siteName: z.string().trim().min(3, "Nama situs wajib diisi.").max(120),
  logoUrl: z.string().trim().optional(),
  faviconUrl: z.string().trim().optional(),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp wajib diisi.")
    .max(24),
  whatsappGreeting: z.string().trim().max(240).optional(),
  email: z.string().trim().email("Email tidak valid."),
  address: z.string().trim().min(10, "Alamat wajib diisi."),
  instagramUrl: z.string().trim().optional(),
  youtubeUrl: z.string().trim().optional(),
  facebookUrl: z.string().trim().optional(),
  ga4MeasurementId: z.string().trim().max(40).optional(),
  gtmContainerId: z.string().trim().max(40).optional(),
  seoDefaultTitle: z.string().trim().max(120).optional(),
  seoDefaultDesc: z.string().trim().max(200).optional(),
});

export const orgTimelineFormSchema = z.object({
  id: z.string().optional(),
  yearLabel: z
    .string()
    .trim()
    .min(2, "Tahun atau periode wajib diisi.")
    .max(30, "Tahun/periode maksimal 30 karakter."),
  title: z
    .string()
    .trim()
    .min(3, "Judul tahap minimal 3 karakter.")
    .max(120, "Judul tahap maksimal 120 karakter."),
  description: z
    .string()
    .trim()
    .min(10, "Penjelasan singkat minimal 10 karakter.")
    .max(600, "Penjelasan singkat maksimal 600 karakter."),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const takmirDigitalFormSchema = z.object({
  title: z.string().trim().min(2, "Judul wajib diisi.").max(120),
  tagline: z.string().trim().min(5, "Subjudul / tagline wajib diisi.").max(200),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter.")
    .max(1500, "Deskripsi maksimal 1500 karakter."),
  badgeTitle: z.string().trim().min(2, "Label utama wajib diisi.").max(80),
  badgeSubtitle: z
    .string()
    .trim()
    .min(2, "Label keterangan wajib diisi.")
    .max(120),
  ctaLabel: z.string().trim().min(2, "Teks tombol wajib diisi.").max(60),
  ctaHref: z
    .string()
    .trim()
    .min(1, "Link tombol wajib diisi.")
    .max(300)
    .refine(
      (val) =>
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("/"),
      "Link tombol harus berupa path internal (/) atau URL https://.",
    ),
  imageUrl: z.string().trim().max(500).optional(),
  imageAlt: z.string().trim().max(200).optional(),
  isPublished: z.boolean().default(true),
});
