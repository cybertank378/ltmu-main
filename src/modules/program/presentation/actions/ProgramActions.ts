"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import { ProgramValidationError } from "@/modules/program/application/usecases/UpsertPriorityProgramUseCase";
import {
  activityScheduleFormSchema,
  priorityProgramFormSchema,
} from "@/modules/program/infrastructure/validators/program.validator";
import { requireAdminSession } from "@/security/adminSession";

export interface ProgramActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim().length === 0) {
    return undefined;
  }
  return value.trim();
}

export async function upsertPriorityProgramAction(
  _prevState: ProgramActionState,
  formData: FormData,
): Promise<ProgramActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = priorityProgramFormSchema.safeParse({
    id: emptyToUndefined(String(formData.get("id") ?? "")),
    title: String(formData.get("title") ?? ""),
    slug: emptyToUndefined(String(formData.get("slug") ?? "")),
    summary: String(formData.get("summary") ?? ""),
    status: String(formData.get("status") ?? "ONGOING"),
    progressPercent: formData.get("progressPercent") ?? 0,
    targetDistrict: String(formData.get("targetDistrict") ?? ""),
    coverImageUrl: emptyToUndefined(
      String(formData.get("coverImageUrl") ?? ""),
    ),
    coverImageAlt: emptyToUndefined(
      String(formData.get("coverImageAlt") ?? ""),
    ),
    sortOrder: formData.get("sortOrder") ?? 0,
    isPublished: formData.get("isPublished") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ??
        "Data Program Prioritas tidak valid.",
    };
  }

  try {
    const { upsertPriorityProgramUseCase } = getCmsContainer();
    const resolvedAlt =
      parsed.data.coverImageUrl && !parsed.data.coverImageAlt
        ? parsed.data.title
        : parsed.data.coverImageAlt;
    await upsertPriorityProgramUseCase.execute({
      ...parsed.data,
      coverImageAlt: resolvedAlt,
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.PRIORITY_PROGRAMS, "max");
    revalidatePath("/dashboard/program");
    revalidatePath("/program/kegiatan");
    revalidatePath("/");
  revalidatePath("/dashboard/program");
  revalidatePath("/program/kegiatan");
  revalidatePath("/");
    return { ok: true, message: "Program Prioritas berhasil disimpan." };
  } catch (error: unknown) {
    if (error instanceof AuthError || error instanceof ProgramValidationError) {
      return { ok: false, message: error.message };
    }
    console.error("[upsertPriorityProgramAction]", error);
    return { ok: false, message: "Gagal menyimpan Program Prioritas." };
  }
}

export async function deletePriorityProgramAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deletePriorityProgramUseCase } = getCmsContainer();
  await deletePriorityProgramUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  revalidateTag(CACHE_TAGS.PRIORITY_PROGRAMS, "max");
  revalidatePath("/dashboard/program");
  revalidatePath("/program/kegiatan");
  revalidatePath("/");
}

export async function upsertActivityScheduleAction(
  _prevState: ProgramActionState,
  formData: FormData,
): Promise<ProgramActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = activityScheduleFormSchema.safeParse({
    id: emptyToUndefined(String(formData.get("id") ?? "")),
    programId: emptyToUndefined(String(formData.get("programId") ?? "")),
    title: String(formData.get("title") ?? ""),
    description: emptyToUndefined(String(formData.get("description") ?? "")),
    frequency: String(formData.get("frequency") ?? "DAILY"),
    districtName: String(formData.get("districtName") ?? ""),
    location: String(formData.get("location") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    timeLabel: String(formData.get("timeLabel") ?? ""),
    coverImageUrl: emptyToUndefined(
      String(formData.get("coverImageUrl") ?? ""),
    ),
    coverImageAlt: emptyToUndefined(
      String(formData.get("coverImageAlt") ?? ""),
    ),
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Data Agenda Kegiatan tidak valid.",
    };
  }

  const parsedDate = new Date(parsed.data.startDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return { ok: false, message: "Format tanggal kegiatan tidak valid." };
  }

  try {
    const { upsertActivityScheduleUseCase } = getCmsContainer();
    await upsertActivityScheduleUseCase.execute({
      data: {
        id: parsed.data.id,
        programId: parsed.data.programId ?? null,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        frequency: parsed.data.frequency,
        districtName: parsed.data.districtName,
        location: parsed.data.location,
        startDate: parsedDate,
        timeLabel: parsed.data.timeLabel,
        coverImageUrl: parsed.data.coverImageUrl ?? null,
        coverImageAlt:
          parsed.data.coverImageUrl && !parsed.data.coverImageAlt
            ? parsed.data.title
            : (parsed.data.coverImageAlt ?? null),
        isActive: parsed.data.isActive,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.ACTIVITY_SCHEDULES, "max");
    revalidatePath("/dashboard/program");
    revalidatePath("/program/kegiatan");
    revalidatePath("/");
  revalidatePath("/dashboard/program");
  revalidatePath("/program/kegiatan");
  revalidatePath("/");
    return { ok: true, message: "Agenda Kegiatan berhasil disimpan." };
  } catch (error: unknown) {
    if (!(error instanceof AuthError)) {
      console.error("[upsertActivityScheduleAction]", error);
    }
    return {
      ok: false,
      message:
        error instanceof AuthError
          ? error.message
          : "Gagal menyimpan Agenda Kegiatan.",
    };
  }
}

export async function deleteActivityScheduleAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteActivityScheduleUseCase } = getCmsContainer();
  await deleteActivityScheduleUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  revalidateTag(CACHE_TAGS.ACTIVITY_SCHEDULES, "max");
  revalidatePath("/dashboard/program");
  revalidatePath("/program/kegiatan");
  revalidatePath("/");
}
