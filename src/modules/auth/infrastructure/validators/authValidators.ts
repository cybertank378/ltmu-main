import { z } from "zod";

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3).max(255).optional(),
    email: z.string().trim().email("Format email tidak valid.").optional(),
    password: z.string().min(1, "Kata sandi wajib diisi."),
  })
  .refine((data) => Boolean(data.identifier || data.email), {
    message: "Username atau email wajib diisi.",
    path: ["identifier"],
  })
  .transform((data) => ({
    identifier: data.identifier ?? data.email ?? "",
    password: data.password,
  }));

export const registerSchema = z.object({
  managerName: z
    .string()
    .trim()
    .min(2, "Nama pengurus minimal 2 karakter.")
    .max(150),
  email: z.string().trim().email("Format email tidak valid."),
  phone: z.string().trim().min(9, "Nomor HP/WA tidak valid.").max(20),
  username: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9._-]{4,30}$/,
      "Username harus 4-30 karakter (huruf, angka, titik, underscore, tanda hubung).",
    ),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128),
  worshipPlaceType: z.enum(["MASJID", "MUSHOLLA"]),
  mosqueName: z
    .string()
    .trim()
    .min(3, "Nama masjid/musholla minimal 3 karakter.")
    .max(200),
  districtCode: z.string().trim().min(1, "Kecamatan wajib dipilih."),
  subDistrictCode: z.string().trim().min(1, "Kelurahan wajib dipilih."),
  fullAddress: z.string().trim().min(5, "Alamat lengkap wajib diisi.").max(500),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export const verifyEmailSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus berupa 6 digit angka."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus berupa 6 digit angka."),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter.")
    .max(128),
  confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi."),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter.")
    .max(128),
  confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
});

export function formatZodIssues(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    const existing = fieldErrors[key] ?? [];
    existing.push(issue.message);
    fieldErrors[key] = existing;
  }
  return fieldErrors;
}
