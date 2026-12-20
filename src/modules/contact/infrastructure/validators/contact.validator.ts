import { z } from "zod";

export const contactFormSchema = z.object({
  category: z
    .enum(["GENERAL", "TAKMIR_REGISTRATION", "PARTNERSHIP"])
    .default("GENERAL"),
  fullName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(120),
  email: z.string().trim().email("Format email tidak valid."),
  phone: z.string().trim().max(24).optional(),
  mosqueName: z.string().trim().max(160).optional(),
  districtName: z.string().trim().max(80).optional(),
  subject: z.string().trim().min(4, "Subjek minimal 4 karakter.").max(160),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(2000),
  website: z.string().max(0).optional(), // Honeypot anti-spam
});

export const updateContactStatusSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["NEW", "READ", "REPLIED"]),
});
