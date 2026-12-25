"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/core/constants/cache-tags";
import { getCmsContainer } from "@/core/di/container";
import { AuthError } from "@/core/errors/AuthError";
import { InvalidMoneyError } from "@/core/utils/Money";
import { financialTransactionFormSchema } from "@/modules/cashbook/infrastructure/validators/cashbook.validator";
import { requireAdminSession } from "@/security/adminSession";

export interface FinanceActionState {
  readonly ok: boolean;
  readonly message: string | null;
}

function emptyToNull(value: string | undefined): string | null {
  if (!value || value.trim().length === 0) {
    return null;
  }
  return value.trim();
}

export async function recordTransactionAction(
  _prevState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  const parsed = financialTransactionFormSchema.safeParse({
    type: String(formData.get("type") ?? "INCOME"),
    category: String(formData.get("category") ?? ""),
    amount: formData.get("amount") ?? 0,
    description: String(formData.get("description") ?? ""),
    transactionDate: String(formData.get("transactionDate") ?? ""),
    receiptUrl: String(formData.get("receiptUrl") ?? ""),
    receiptAlt: String(formData.get("receiptAlt") ?? ""),
    referenceNo: String(formData.get("referenceNo") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data transaksi tidak valid.",
    };
  }

  const txDate = new Date(parsed.data.transactionDate);
  if (Number.isNaN(txDate.getTime())) {
    return { ok: false, message: "Format tanggal transaksi tidak valid." };
  }

  try {
    const { recordTransactionUseCase } = getCmsContainer();
    await recordTransactionUseCase.execute({
      type: parsed.data.type,
      category: parsed.data.category,
      amount: parsed.data.amount,
      description: parsed.data.description,
      transactionDate: txDate,
      receiptUrl: emptyToNull(parsed.data.receiptUrl),
      receiptAlt: emptyToNull(parsed.data.receiptAlt),
      referenceNo: emptyToNull(parsed.data.referenceNo),
      actorId: actor.id,
      actorRole: actor.role,
    });
    revalidateTag(CACHE_TAGS.FINANCE_LEDGER, "max");
    revalidatePath("/dashboard/keuangan");
    revalidatePath("/program/keuangan");
    revalidatePath("/");
    return {
      ok: true,
      message: "Transaksi kas berhasil dicatat dan dipublikasikan.",
    };
  } catch (error: unknown) {
    if (error instanceof AuthError || error instanceof InvalidMoneyError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Gagal mencatat transaksi kas." };
  }
}

export async function deleteTransactionAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    return;
  }

  const { deleteTransactionUseCase } = getCmsContainer();
  await deleteTransactionUseCase.execute({
    id,
    actorId: actor.id,
    actorRole: actor.role,
  });
  revalidateTag(CACHE_TAGS.FINANCE_LEDGER, "max");
  revalidatePath("/dashboard/keuangan");
  revalidatePath("/program/keuangan");
  revalidatePath("/");
}
