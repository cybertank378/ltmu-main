import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Username atau email minimal 3 karakter.")
    .max(120, "Username atau email maksimal 120 karakter."),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(128, "Kata sandi maksimal 128 karakter."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
