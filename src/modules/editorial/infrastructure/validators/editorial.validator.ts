import { z } from "zod";

export const postFormSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["NEWS", "KHUTBAH"]).default("NEWS"),
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(180),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(400),
  bodyText: z
    .string()
    .trim()
    .min(20, "Konten artikel/khutbah minimal 20 karakter."),
  coverImageUrl: z.string().trim().optional(),
  coverImageAlt: z.string().trim().max(160).optional(),
  status: z
    .enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"])
    .default("DRAFT"),
  scheduledAt: z.string().trim().optional(),
  metaTitle: z.string().trim().max(120).optional(),
  metaDescription: z.string().trim().max(200).optional(),
  ogImageUrl: z.string().trim().optional(),
  canonicalUrl: z.string().trim().optional(),
});

export const galleryItemFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Judul foto minimal 3 karakter.").max(140),
  category: z.string().trim().min(2, "Kategori galeri wajib diisi.").max(80),
  caption: z.string().trim().max(400).optional(),
  imageUrl: z.string().trim().min(1, "URL gambar WebP wajib diisi."),
  imageAlt: z.string().trim().min(3, "Alt text gambar wajib diisi.").max(160),
  eventDate: z.string().trim().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});
