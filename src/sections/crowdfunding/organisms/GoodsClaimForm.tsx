"use client";

import { type SubmitEvent, useState } from "react";
import type { CampaignItemDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import { useCrowdfundingApi } from "@/modules/crowdfunding/presentation/hooks/useCrowdfundingApi";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface GoodsClaimFormProps {
  readonly item: CampaignItemDTO;
  readonly requesterMasjidId: string;
  readonly onSuccess?: () => void;
  readonly onCancel?: () => void;
}

export function GoodsClaimForm({
  item,
  requesterMasjidId,
  onSuccess,
  onCancel,
}: GoodsClaimFormProps) {
  const { isLoading, submitClaim } = useCrowdfundingApi();
  const [qtyRequested, setQtyRequested] = useState(1);
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const result = await submitClaim({
      campaignItemId: item.id,
      requesterMasjidId,
      qtyRequested,
      notes: notes.trim() || undefined,
    });

    if (!result.ok) {
      setFeedback({
        type: "error",
        message: result.errorMessage ?? "Gagal mengajukan klaim hibah barang.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: "Pengajuan klaim berhasil dikirim untuk verifikasi pengurus.",
    });
    onSuccess?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-900">
          Formulir Klaim Hibah: {item.itemName}
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Maksimal tersedia: {item.qtyAvailable} {item.unit}
        </p>
      </div>

      <TextField
        id="claim-qty"
        label={`Jumlah Permintaan (${item.unit})`}
        type="number"
        min={1}
        max={item.qtyAvailable}
        value={qtyRequested}
        onChange={(e) => setQtyRequested(Number(e.target.value))}
        required
      />

      <TextAreaField
        id="claim-notes"
        label="Catatan Kebutuhan Masjid / Mushola"
        rows={3}
        maxLengthValue={500}
        showCounter
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Contoh: Untuk penggantian sajadah ruang sholat utama Mushola Al-Huda."
      />

      {feedback ? (
        <output
          className={`block rounded-lg px-3 py-2 text-xs font-medium ${
            feedback.type === "error"
              ? "bg-red-50 text-red-800"
              : "bg-emerald-50 text-emerald-900"
          }`}
        >
          {feedback.message}
        </output>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Batal
          </Button>
        ) : null}
        <Button
          type="submit"
          isLoading={isLoading}
          disabled={item.qtyAvailable <= 0}
        >
          Kirim Pengajuan Klaim
        </Button>
      </div>
    </form>
  );
}
