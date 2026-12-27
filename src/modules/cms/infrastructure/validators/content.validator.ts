import { z } from "zod";

const contentSectionSchema = z.object({
  sectionType: z.enum([
    "HERO",
    "ABOUT",
    "SERVICES",
    "PORTFOLIO",
    "TESTIMONIALS",
    "FAQ",
    "LATEST_NEWS",
    "CONTACT_LEAD",
  ]),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  contentJson: z.record(z.string(), z.unknown()).default({}),
  isVisible: z.boolean().default(true),
});

export const createContentSchema = z.object({
  code: z.string().trim().min(2, "Kode/slug minimal 2 karakter.").max(80),
  locale: z.enum(["id", "en"]).default("id"),
  title: z.string().trim().min(3, "Judul konten minimal 3 karakter.").max(180),
  body: z
    .string()
    .max(100_000, "Isi konten maksimal 100.000 karakter.")
    .nullable()
    .optional(),
  seoTitle: z.string().trim().max(120).nullable().optional(),
  seoDescription: z.string().trim().max(200).nullable().optional(),
  ogImageUrl: z.string().trim().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).default("DRAFT"),
  sections: z.array(contentSectionSchema).optional(),
});

export const updateContentSchema = createContentSchema.partial();

export const contentQuerySchema = z.object({
  search: z.string().trim().optional(),
  locale: z.enum(["id", "en"]).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).optional(),
  includeDeleted: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
