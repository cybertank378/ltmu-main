"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import { InvalidMoneyError } from "@/core/utils/Money";
import { logger } from "@/libs/logger";
import { DonationDomainError } from "@/modules/donation/application/usecases/CreateDonationUseCase";
import {
  campaignFormSchema,
  donationFormSchema,
} from "@/modules/donation/infrastructure/validators/donation.validator";
import { requireAdminSession } from "@/security/adminSession";
import {
  extractClientIpFromHeaders,
  publicSubmissionRateLimiter,
} from "@/security/slidingWindowRateLimiter";

export interface CrowdfundingActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim().length === 0) {
    return undefined;
  }
  return value.trim();
}

export async function submitDonationAction(
  _prevState: CrowdfundingActionState,
  formData: FormData,
): Promise<CrowdfundingActionState> {
  const reqHeaders = await headers();
  const clientIp = extractClientIpFromHeaders(reqHeaders);
  const quota = publicSubmissionRateLimiter.consume(`donation:${clientIp}`);
  if (!quota.allowed) {
    logger.warn("donation_rate_limited", { clientIp });
    return {
      ok: false,
      message:
        "Terlalu banyak pengiriman donasi dari perangkat Anda. Mohon tunggu beberapa menit.",
    };
  }

  const isAnonymous =
    formData.get("isAnonymous") === "true" ||
    formData.get("isAnonymous") === "on";

  const parsed = donationFormSchema.safeParse({
    campaignId: String(formData.get("campaignId") ?? ""),
    donorName: String(formData.get("donorName") ?? ""),
    isAnonymous,
    donorEmail: String(formData.get("donorEmail") ?? ""),
    donorPhone: String(formData.get("donorPhone") ?? ""),
    amount: formData.get("amount") ?? 0,
    prayer: String(formData.get("prayer") ?? ""),
    paymentRef: String(formData.get("paymentRef") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data donasi tidak valid.",
    };
  }

  try {
    const { createDonationUseCase } = getCmsContainer();
    await createDonationUseCase.execute({
      campaignId: parsed.data.campaignId,
      donorName: parsed.data.donorName,
      isAnonymous: parsed.data.isAnonymous,
      donorEmail: emptyToUndefined(parsed.data.donorEmail) ?? null,
      donorPhone: emptyToUndefined(parsed.data.donorPhone) ?? null,
      amount: parsed.data.amount,
      prayer: emptyToUndefined(parsed.data.prayer) ?? null,
      paymentRef: emptyToUndefined(parsed.data.paymentRef) ?? null,
    });
    revalidateTag(CACHE_TAGS.RECENT_DONATIONS, "max");
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
  revalidatePath("/dashboard/crowdfunding");
  revalidatePath("/program/crowdfunding");
  revalidatePath("/");
    return {
      ok: true,
      message:
        "Jazakumullahu khairan! Donasi Anda telah tercatat dan menunggu verifikasi Bendahara LTMNU.",
    };
  } catch (error: unknown) {
    if (
      error instanceof DonationDomainError ||
      error instanceof InvalidMoneyError
    ) {
      return { ok: false, message: error.message };
    }
    return {
      ok: false,
      message: "Gagal mengirim donasi. Silakan coba lagi.",
    };
  }
}

export async function saveCampaignAction(
  _prevState: CrowdfundingActionState,
  formData: FormData,
): Promise<CrowdfundingActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = campaignFormSchema.safeParse({
    id: emptyToUndefined(String(formData.get("id") ?? "")),
    title: String(formData.get("title") ?? ""),
    slug: emptyToUndefined(String(formData.get("slug") ?? "")),
    category: String(formData.get("category") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    targetAmount: formData.get("targetAmount") ?? 0,
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    coverImageUrl: emptyToUndefined(
      String(formData.get("coverImageUrl") ?? ""),
    ),
    coverImageAlt: emptyToUndefined(
      String(formData.get("coverImageAlt") ?? ""),
    ),
    status: String(formData.get("status") ?? "ACTIVE"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data kampanye tidak valid.",
    };
  }

  const startDate = new Date(parsed.data.startDate);
  const endDate = new Date(parsed.data.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return { ok: false, message: "Format tanggal kampanye tidak valid." };
  }

  try {
    const { upsertCampaignUseCase } = getCmsContainer();
    await upsertCampaignUseCase.execute({
      ...parsed.data,
      startDate,
      endDate,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.CROWDFUNDING_CAMPAIGNS, "max");
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
  revalidatePath("/dashboard/crowdfunding");
  revalidatePath("/program/crowdfunding");
  revalidatePath("/");
    return { ok: true, message: "Kampanye crowdfunding berhasil disimpan." };
  } catch (error: unknown) {
    if (error instanceof AuthError || error instanceof InvalidMoneyError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Gagal menyimpan kampanye." };
  }
}

export async function verifyDonationAction(
  _prevState: CrowdfundingActionState,
  formData: FormData,
): Promise<CrowdfundingActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const donationId = String(formData.get("donationId") ?? "").trim();
  if (!donationId) {
    return { ok: false, message: "ID donasi tidak valid." };
  }

  try {
    const { verifyDonationUseCase } = getCmsContainer();
    await verifyDonationUseCase.execute({
      donationId,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.CROWDFUNDING_CAMPAIGNS, "max");
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
  revalidatePath("/dashboard/crowdfunding");
  revalidatePath("/program/crowdfunding");
  revalidatePath("/");
    revalidateTag(CACHE_TAGS.RECENT_DONATIONS, "max");
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
  revalidatePath("/dashboard/crowdfunding");
  revalidatePath("/program/crowdfunding");
  revalidatePath("/");
    revalidateTag(CACHE_TAGS.FINANCE_LEDGER, "max");
    revalidatePath("/dashboard/keuangan");
    revalidatePath("/program/keuangan");
  revalidatePath("/dashboard/keuangan");
  revalidatePath("/program/keuangan");
    return {
      ok: true,
      message:
        "Donasi berhasil diverifikasi dan disinkronkan secara atomik ke Buku Kas.",
    };
  } catch (error: unknown) {
    if (error instanceof AuthError || error instanceof DonationDomainError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Gagal memverifikasi donasi." };
  }
}

export async function rejectDonationAction(
  _prevState: CrowdfundingActionState,
  formData: FormData,
): Promise<CrowdfundingActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const donationId = String(formData.get("donationId") ?? "").trim();
  if (!donationId) {
    return { ok: false, message: "ID donasi tidak valid." };
  }

  try {
    const { rejectDonationUseCase } = getCmsContainer();
    await rejectDonationUseCase.execute({
      donationId,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.RECENT_DONATIONS, "max");
    revalidatePath("/dashboard/crowdfunding");
    revalidatePath("/program/crowdfunding");
    revalidatePath("/");
  revalidatePath("/dashboard/crowdfunding");
  revalidatePath("/program/crowdfunding");
  revalidatePath("/");
    return { ok: true, message: "Donasi ditandai sebagai ditolak (REJECTED)." };
  } catch (error: unknown) {
    if (error instanceof AuthError || error instanceof DonationDomainError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Gagal menolak donasi." };
  }
}
