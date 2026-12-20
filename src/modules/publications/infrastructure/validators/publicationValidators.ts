import { z } from "zod";

export const publicationStatusSchema = z.enum(["DRAFT", "REVIEW", "PUBLISHED"]);

export const createPublicationSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(180),
  slug: z.string().trim().min(3).max(120).optional(),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(500),
  content: z.string().trim().min(20, "Konten minimal 20 karakter."),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(60),
  coverImage: z.string().url("URL gambar tidak valid.").nullable().optional(),
  status: publicationStatusSchema.optional().default("DRAFT"),
  authorUserId: z.string().trim().min(1, "ID penulis wajib diisi."),
});

export const listPublicationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  category: z.string().trim().min(1).optional(),
  status: publicationStatusSchema.optional(),
  search: z.string().trim().min(1).max(120).optional(),
  includeDeleted: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export function formatPublicationZodErrors(
  error: z.ZodError,
): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    const list = details[key] ?? [];
    list.push(issue.message);
    details[key] = list;
  }
  return details;
}
