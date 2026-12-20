import { z } from "zod";
import { CMS_LOCALES } from "@/modules/cms/domain/value-objects/CmsLocale";
import { CMS_SECTION_TYPES } from "@/modules/cms/domain/value-objects/CmsSectionType";

export const cmsSectionSchema = z.object({
  sectionType: z.enum(CMS_SECTION_TYPES),
  sortOrder: z.number().int().min(0),
  contentJson: z.record(z.string(), z.unknown()),
  isVisible: z.boolean().optional().default(true),
});

export const upsertCmsPageSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  locale: z.enum(CMS_LOCALES),
  title: z.string().trim().min(2).max(200),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  ogImageUrl: z.string().url().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]),
  sections: z.array(cmsSectionSchema),
  diffSummary: z.string().trim().max(250).optional(),
});
