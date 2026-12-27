"use server";

import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import {
  boardMemberFormSchema,
  heroSlideFormSchema,
  orgProfileFormSchema,
  orgTimelineFormSchema,
  siteSettingFormSchema,
  takmirDigitalFormSchema,
} from "@/modules/cms/infrastructure/validators/cmsCore.validator";
import { requireAdminSession } from "@/security/adminSession";

export interface CmsActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

function emptyToNull(value: string | undefined): string | null {
  if (!value || value.trim().length === 0) {
    return null;
  }
  return value.trim();
}

export async function upsertHeroSlideAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = heroSlideFormSchema.safeParse({
    id: emptyToNull(String(formData.get("id") ?? "")) ?? undefined,
    title: String(formData.get("title") ?? ""),
    subtitle: String(formData.get("subtitle") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    imageAlt: String(formData.get("imageAlt") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data Hero Slide tidak valid.",
    };
  }

  try {
    const { upsertHeroSlideUseCase } = getCmsContainer();
    await upsertHeroSlideUseCase.execute({
      data: {
        ...parsed.data,
        ctaLabel: emptyToNull(parsed.data.ctaLabel),
        ctaHref: emptyToNull(parsed.data.ctaHref),
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.HERO_SLIDES, "max");
    revalidatePath("/dashboard/hero");
    revalidatePath("/");
    return {
      ok: true,
      message: "Hero Slide berhasil disimpan dan di-revalidate.",
    };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan Hero Slide.",
    };
  }
}

export async function deleteHeroSlideAction(formData: FormData): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteHeroSlideUseCase } = getCmsContainer();
  await deleteHeroSlideUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  revalidateTag(CACHE_TAGS.HERO_SLIDES, "max");
  revalidatePath("/dashboard/hero");
  revalidatePath("/");
}

export async function updateOrganizationProfileAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = orgProfileFormSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    vision: String(formData.get("vision") ?? ""),
    missionsText: String(formData.get("missionsText") ?? ""),
    strategicGoalsText: String(formData.get("strategicGoalsText") ?? ""),
    skNumber: String(formData.get("skNumber") ?? ""),
    secretariatAddress: String(formData.get("secretariatAddress") ?? ""),
    mapsExternalUrl: String(formData.get("mapsExternalUrl") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data Profil Lembaga tidak valid.",
    };
  }

  const trimmedMissions = parsed.data.missionsText.trim();
  const missionJson = trimmedMissions.startsWith("{")
    ? [trimmedMissions]
    : parsed.data.missionsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

  const rawGoals = (parsed.data.strategicGoalsText ?? "").trim();
  const strategicGoalsJson = rawGoals
    ? rawGoals.startsWith("{")
      ? [rawGoals]
      : rawGoals
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
    : [];

  try {
    const { updateOrgProfileUseCase } = getCmsContainer();
    await updateOrgProfileUseCase.execute({
      data: {
        name: parsed.data.name,
        tagline: emptyToNull(parsed.data.tagline),
        vision: parsed.data.vision,
        missionJson,
        strategicGoalsJson,
        skNumber: parsed.data.skNumber,
        secretariatAddress: parsed.data.secretariatAddress,
        mapsExternalUrl: emptyToNull(parsed.data.mapsExternalUrl),
        email: parsed.data.email,
        phone: parsed.data.phone,
        whatsappNumber: parsed.data.whatsappNumber,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    updateTag(CACHE_TAGS.ORG_PROFILE);
    revalidatePath("/dashboard/profil");
    revalidatePath("/profil");
    revalidatePath("/kontak");
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return { ok: true, message: "Profil Lembaga berhasil diperbarui." };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal memperbarui Profil Lembaga.",
    };
  }
}

export async function upsertBoardMemberAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = boardMemberFormSchema.safeParse({
    id: emptyToNull(String(formData.get("id") ?? "")) ?? undefined,
    name: String(formData.get("name") ?? ""),
    position: String(formData.get("position") ?? ""),
    division: String(formData.get("division") ?? ""),
    photoUrl: String(formData.get("photoUrl") ?? ""),
    photoAlt: String(formData.get("photoAlt") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid.",
    };
  }

  try {
    const { upsertBoardMemberUseCase } = getCmsContainer();
    await upsertBoardMemberUseCase.execute({
      data: {
        ...parsed.data,
        photoUrl: emptyToNull(parsed.data.photoUrl),
        photoAlt: emptyToNull(parsed.data.photoAlt),
        bio: emptyToNull(parsed.data.bio),
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    updateTag(CACHE_TAGS.BOARD_MEMBERS);
    revalidatePath("/dashboard/profil");
    revalidatePath("/profil");
    return { ok: true, message: "Data pengurus berhasil disimpan." };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan pengurus.",
    };
  }
}

export async function deleteBoardMemberAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteBoardMemberUseCase } = getCmsContainer();
  await deleteBoardMemberUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  updateTag(CACHE_TAGS.BOARD_MEMBERS);
  revalidatePath("/dashboard/profil");
  revalidatePath("/profil");
}

export async function upsertOrganizationTimelineAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = orgTimelineFormSchema.safeParse({
    id: emptyToNull(String(formData.get("id") ?? "")) ?? undefined,
    yearLabel: String(formData.get("yearLabel") ?? ""),
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Data Timeline Organisasi tidak valid.",
    };
  }

  try {
    const { upsertOrganizationTimelineUseCase } = getCmsContainer();
    await upsertOrganizationTimelineUseCase.execute({
      data: parsed.data,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.ORG_TIMELINE, "max");
    revalidatePath("/dashboard/timeline");
    revalidatePath("/");
    return {
      ok: true,
      message: "Tahap sejarah organisasi berhasil disimpan.",
    };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan tahap sejarah organisasi.",
    };
  }
}

export async function deleteOrganizationTimelineAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteOrganizationTimelineUseCase } = getCmsContainer();
  await deleteOrganizationTimelineUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  revalidateTag(CACHE_TAGS.ORG_TIMELINE, "max");
  revalidatePath("/dashboard/timeline");
  revalidatePath("/");
}

export async function updateSiteSettingAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN"]);

  const parsed = siteSettingFormSchema.safeParse({
    siteName: String(formData.get("siteName") ?? ""),
    logoUrl: String(formData.get("logoUrl") ?? ""),
    faviconUrl: String(formData.get("faviconUrl") ?? ""),
    whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
    whatsappGreeting: String(formData.get("whatsappGreeting") ?? ""),
    email: String(formData.get("email") ?? ""),
    address: String(formData.get("address") ?? ""),
    instagramUrl: String(formData.get("instagramUrl") ?? ""),
    youtubeUrl: String(formData.get("youtubeUrl") ?? ""),
    facebookUrl: String(formData.get("facebookUrl") ?? ""),
    ga4MeasurementId: String(formData.get("ga4MeasurementId") ?? ""),
    gtmContainerId: String(formData.get("gtmContainerId") ?? ""),
    seoDefaultTitle: String(formData.get("seoDefaultTitle") ?? ""),
    seoDefaultDesc: String(formData.get("seoDefaultDesc") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Data Pengaturan Global tidak valid.",
    };
  }

  const socialLinksJson: Record<string, string> = {};
  if (parsed.data.instagramUrl) {
    socialLinksJson.instagram = parsed.data.instagramUrl;
  }
  if (parsed.data.youtubeUrl) {
    socialLinksJson.youtube = parsed.data.youtubeUrl;
  }
  if (parsed.data.facebookUrl) {
    socialLinksJson.facebook = parsed.data.facebookUrl;
  }

  try {
    const { updateSiteSettingUseCase } = getCmsContainer();
    await updateSiteSettingUseCase.execute({
      data: {
        siteName: parsed.data.siteName,
        logoUrl: emptyToNull(parsed.data.logoUrl),
        faviconUrl: emptyToNull(parsed.data.faviconUrl),
        whatsappNumber: parsed.data.whatsappNumber,
        whatsappGreeting: emptyToNull(parsed.data.whatsappGreeting),
        email: parsed.data.email,
        address: parsed.data.address,
        socialLinksJson,
        ga4MeasurementId: emptyToNull(parsed.data.ga4MeasurementId),
        gtmContainerId: emptyToNull(parsed.data.gtmContainerId),
        seoDefaultTitle: emptyToNull(parsed.data.seoDefaultTitle),
        seoDefaultDesc: emptyToNull(parsed.data.seoDefaultDesc),
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    updateTag(CACHE_TAGS.SITE_SETTINGS);
    revalidatePath("/", "layout");
    revalidatePath("/dashboard/settings");
    return { ok: true, message: "Pengaturan Global berhasil disimpan." };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan Pengaturan Global.",
    };
  }
}

export async function rollbackAuditAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN"]);
  const auditLogId = String(formData.get("auditLogId") ?? "").trim();
  if (!auditLogId) {
    return { ok: false, message: "ID audit log tidak valid." };
  }

  try {
    const { rollbackEntityUseCase } = getCmsContainer();
    await rollbackEntityUseCase.execute({
      auditLogId,
      actorId: actor.id,
      actorRole: actor.role,
    });
    for (const tag of Object.values(CACHE_TAGS)) {
      revalidateTag(tag, "max");
    }
    return { ok: true, message: "Snapshot berhasil dikembalikan (Rollback)." };
  } catch (error: unknown) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Gagal melakukan rollback.",
    };
  }
}

export async function updateTakmirDigitalSectionAction(
  _prevState: CmsActionState,
  formData: FormData,
): Promise<CmsActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = takmirDigitalFormSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    description: String(formData.get("description") ?? ""),
    badgeTitle: String(formData.get("badgeTitle") ?? ""),
    badgeSubtitle: String(formData.get("badgeSubtitle") ?? ""),
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaHref: String(formData.get("ctaHref") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    imageAlt: String(formData.get("imageAlt") ?? ""),
    isPublished: formData.get("isPublished") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data TakmirDigital tidak valid.",
    };
  }

  try {
    const { updateTakmirDigitalSectionUseCase } = getCmsContainer();
    await updateTakmirDigitalSectionUseCase.execute({
      data: {
        title: parsed.data.title,
        tagline: parsed.data.tagline,
        description: parsed.data.description,
        badgeTitle: parsed.data.badgeTitle,
        badgeSubtitle: parsed.data.badgeSubtitle,
        ctaLabel: parsed.data.ctaLabel,
        ctaHref: parsed.data.ctaHref,
        imageUrl: emptyToNull(parsed.data.imageUrl),
        imageAlt: emptyToNull(parsed.data.imageAlt),
        isPublished: parsed.data.isPublished,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.TAKMIR_DIGITAL, "max");
    revalidatePath("/dashboard/takmir-digital");
    revalidatePath("/");
    return {
      ok: true,
      message: parsed.data.isPublished
        ? "Section TakmirDigital disimpan dan ditampilkan di Serambi."
        : "Section TakmirDigital disimpan sebagai draft (disembunyikan).",
    };
  } catch (error: unknown) {
    console.error("Failed to update TakmirDigital section:", error);
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan section TakmirDigital.",
    };
  }
}

export async function manualRevalidateAction(
  _prevState: CmsActionState,
): Promise<CmsActionState> {
  await requireAdminSession(["SUPER_ADMIN"]);
  for (const tag of Object.values(CACHE_TAGS)) {
    revalidateTag(tag, "max");
  }
  return {
    ok: true,
    message: "Seluruh ISR Cache Tag berhasil di-revalidate.",
  };
}
