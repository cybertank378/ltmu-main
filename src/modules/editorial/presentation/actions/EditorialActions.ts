"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import { logger } from "@/libs/logger";
import {
  parseRichTextDocument,
  type RichTextDocument,
} from "@/modules/editorial/domain/value-objects/RichTextJson";
import {
  galleryItemFormSchema,
  postFormSchema,
} from "@/modules/editorial/infrastructure/validators/editorial.validator";
import { requireAdminSession } from "@/security/adminSession";

export interface PublicationActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

function emptyToNull(value: string | undefined): string | null {
  if (!value || value.trim().length === 0) {
    return null;
  }
  return value.trim();
}

function buildSafeRichTextFromInput(rawBody: string): RichTextDocument {
  const trimmed = rawBody.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsedJson: unknown = JSON.parse(trimmed);
      const validDoc = parseRichTextDocument(parsedJson);
      if (validDoc) {
        return validDoc;
      }
    } catch {
      // Fall back to paragraph splitting
    }
  }

  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  return {
    type: "doc",
    content: paragraphs.map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  };
}

export async function savePostAction(
  _prevState: PublicationActionState,
  formData: FormData,
): Promise<PublicationActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = postFormSchema.safeParse({
    id: emptyToNull(String(formData.get("id") ?? "")) ?? undefined,
    type: String(formData.get("type") ?? "NEWS"),
    title: String(formData.get("title") ?? ""),
    slug: emptyToNull(String(formData.get("slug") ?? "")) ?? undefined,
    excerpt: String(formData.get("excerpt") ?? ""),
    bodyText: String(formData.get("bodyText") ?? ""),
    coverImageUrl: String(formData.get("coverImageUrl") ?? ""),
    coverImageAlt: String(formData.get("coverImageAlt") ?? ""),
    status: String(formData.get("status") ?? "DRAFT"),
    scheduledAt: String(formData.get("scheduledAt") ?? ""),
    metaTitle: String(formData.get("metaTitle") ?? ""),
    metaDescription: String(formData.get("metaDescription") ?? ""),
    ogImageUrl: String(formData.get("ogImageUrl") ?? ""),
    canonicalUrl: String(formData.get("canonicalUrl") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data publikasi tidak valid.",
    };
  }

  try {
    const contentJson = buildSafeRichTextFromInput(parsed.data.bodyText);
    const isScheduled = parsed.data.status === "SCHEDULED";
    const parsedScheduleDate = parsed.data.scheduledAt
      ? new Date(parsed.data.scheduledAt)
      : null;
    if (
      isScheduled &&
      (!parsedScheduleDate || Number.isNaN(parsedScheduleDate.getTime()))
    ) {
      return {
        ok: false,
        message: "Tanggal & waktu tayang wajib diisi untuk status SCHEDULED.",
      };
    }

    const { savePostUseCase } = getCmsContainer();
    const saved = await savePostUseCase.execute({
      id: parsed.data.id,
      type: parsed.data.type,
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      contentJson,
      coverImageUrl: emptyToNull(parsed.data.coverImageUrl),
      coverImageAlt: emptyToNull(parsed.data.coverImageAlt),
      status:
        parsed.data.status === "SCHEDULED" ? "PUBLISHED" : parsed.data.status,
      publishedAt: isScheduled ? parsedScheduleDate : undefined,
      metaTitle: emptyToNull(parsed.data.metaTitle),
      metaDescription: emptyToNull(parsed.data.metaDescription),
      ogImageUrl: emptyToNull(parsed.data.ogImageUrl),
      canonicalUrl: emptyToNull(parsed.data.canonicalUrl),
      actorId: actor.id,
      actorRole: actor.role,
    });

    updateTag(CACHE_TAGS.POSTS);
    updateTag(`post-${saved.slug}`);
    revalidatePath("/dashboard/publikasi");
    revalidatePath("/publikasi");
    revalidatePath(`/publikasi/${saved.slug}`);
    revalidatePath("/");
    revalidatePath("/id");
    revalidatePath("/en");
    return {
      ok: true,
      message: `Publikasi "${saved.title}" berhasil disimpan (${saved.status}).`,
    };
  } catch (error: unknown) {
    logger.error("save_post_failed", {
      error: error instanceof Error ? error.message : String(error),
      actorId: actor.id,
    });
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan publikasi.",
    };
  }
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deletePostUseCase } = getCmsContainer();
  const deletedSlug = await deletePostUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });

  updateTag(CACHE_TAGS.POSTS);
  revalidatePath("/dashboard/publikasi");
  revalidatePath("/publikasi");
  revalidatePath("/");
  revalidatePath("/id");
  revalidatePath("/en");
  if (deletedSlug) {
    updateTag(`post-${deletedSlug}`);
    revalidatePath(`/publikasi/${deletedSlug}`);
  }
}

export async function saveGalleryItemAction(
  _prevState: PublicationActionState,
  formData: FormData,
): Promise<PublicationActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = galleryItemFormSchema.safeParse({
    id: emptyToNull(String(formData.get("id") ?? "")) ?? undefined,
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? ""),
    caption: String(formData.get("caption") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    imageAlt: String(formData.get("imageAlt") ?? ""),
    eventDate: String(formData.get("eventDate") ?? ""),
    sortOrder: formData.get("sortOrder") ?? 0,
    isPublished: formData.get("isPublished") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data galeri foto tidak valid.",
    };
  }

  const parsedEventDate = parsed.data.eventDate
    ? new Date(parsed.data.eventDate)
    : null;

  try {
    const { upsertGalleryItemUseCase } = getCmsContainer();
    await upsertGalleryItemUseCase.execute({
      data: {
        id: parsed.data.id,
        title: parsed.data.title,
        category: parsed.data.category,
        caption: emptyToNull(parsed.data.caption),
        imageUrl: parsed.data.imageUrl,
        imageAlt: parsed.data.imageAlt,
        eventDate:
          parsedEventDate && !Number.isNaN(parsedEventDate.getTime())
            ? parsedEventDate
            : null,
        sortOrder: parsed.data.sortOrder,
        isPublished: parsed.data.isPublished,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    updateTag(CACHE_TAGS.GALLERY_ITEMS);
    revalidatePath("/dashboard/publikasi");
    revalidatePath("/publikasi");
    return { ok: true, message: "Foto galeri dokumentasi berhasil disimpan." };
  } catch (error: unknown) {
    logger.error("save_gallery_failed", {
      error: error instanceof Error ? error.message : String(error),
      actorId: actor.id,
    });
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan foto galeri.",
    };
  }
}

export async function deleteGalleryItemAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteGalleryItemUseCase } = getCmsContainer();
  await deleteGalleryItemUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  updateTag(CACHE_TAGS.GALLERY_ITEMS);
  revalidatePath("/dashboard/publikasi");
  revalidatePath("/publikasi");
}
