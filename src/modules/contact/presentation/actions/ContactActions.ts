"use server";

import { revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import { logger } from "@/libs/logger";
import {
  contactFormSchema,
  updateContactStatusSchema,
} from "@/modules/contact/infrastructure/validators/contact.validator";
import { requireAdminSession } from "@/security/adminSession";
import {
  extractClientIpFromHeaders,
  publicSubmissionRateLimiter,
} from "@/security/slidingWindowRateLimiter";

export interface ContactActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

export async function submitContactAction(
  _prevState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const reqHeaders = await headers();
  const clientIp = extractClientIpFromHeaders(reqHeaders);
  const quota = publicSubmissionRateLimiter.consume(`contact:${clientIp}`);
  if (!quota.allowed) {
    logger.warn("contact_rate_limited", { clientIp });
    return {
      ok: false,
      message:
        "Terlalu banyak pengiriman pesan. Silakan coba kembali dalam beberapa menit.",
    };
  }

  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot.length > 0) {
    return {
      ok: true,
      message: "Terima kasih! Pesan Anda telah kami terima.",
    };
  }

  const parsed = contactFormSchema.safeParse({
    category: String(formData.get("category") ?? "GENERAL"),
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    mosqueName: String(formData.get("mosqueName") ?? ""),
    districtName: String(formData.get("districtName") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
    website: "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir.",
    };
  }

  const mappedType =
    parsed.data.category === "TAKMIR_REGISTRATION"
      ? "TAKMIR_REGISTRATION"
      : "GENERAL";
  const subjectPrefix =
    parsed.data.category === "PARTNERSHIP" ? "[Kemitraan] " : "";

  try {
    const { submitContactUseCase } = getCmsContainer();
    await submitContactUseCase.execute({
      type: mappedType,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      mosqueName: parsed.data.mosqueName || null,
      districtName: parsed.data.districtName || null,
      subject: `${subjectPrefix}${parsed.data.subject}`,
      message: parsed.data.message,
    });
    revalidateTag(CACHE_TAGS.CONTACT_INBOX, "max");
    return {
      ok: true,
      message:
        "Terima kasih! Pesan Anda telah tersimpan dan diteruskan ke Sekretariat PC LTMNU Kota Tangerang.",
    };
  } catch {
    return {
      ok: false,
      message: "Gagal mengirim pesan. Silakan coba beberapa saat lagi.",
    };
  }
}

export async function updateContactStatusAction(
  _prevState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = updateContactStatusSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: "Status kotak masuk tidak valid." };
  }

  try {
    const { updateContactStatusUseCase } = getCmsContainer();
    await updateContactStatusUseCase.execute({
      id: parsed.data.id,
      status: parsed.data.status,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.CONTACT_INBOX, "max");
    return { ok: true, message: "Status pesan berhasil diperbarui." };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal memperbarui status pesan.",
    };
  }
}
