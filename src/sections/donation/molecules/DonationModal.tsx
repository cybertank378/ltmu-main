"use client";

import { HandHeart, X } from "lucide-react";
import { useActionState, useState } from "react";
import { formatRupiah } from "@/core/utils/Money";
import type { CrowdfundingCampaignRecord } from "@/modules/donation/domain/interfaces/DonationInterfaces";
import {
  type CrowdfundingActionState,
  submitDonationAction,
} from "@/modules/donation/presentation/actions/DonationActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CrowdfundingActionState = { ok: false, message: null };
const QUICK_AMOUNTS = [50_000, 100_000, 250_000, 500_000] as const;

const ANON_OPTIONS = [
  { value: "false", label: "Tampilkan Nama Saya" },
  { value: "true", label: "Sembunyikan sebagai Hamba Allah (Anonim)" },
] as const;

interface DonationModalProps {
  readonly campaign: CrowdfundingCampaignRecord;
  readonly onClose: () => void;
}

export function DonationModal({ campaign, onClose }: DonationModalProps) {
  const [amount, setAmount] = useState("100000");
  const [isAnonymous, setIsAnonymous] = useState("false");
  const [state, formAction, isPending] = useActionState(
    submitDonationAction,
    INITIAL_STATE,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Infaq Kemakmuran Masjid
            </p>
            <h2
              id="donation-modal-title"
              className="mt-1 font-serif text-lg font-bold text-slate-950"
            >
              {campaign.title}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Tutup modal donasi"
            onClick={onClose}
          >
            <X size={18} />
          </Button>
        </div>

        <form action={formAction} className="mt-5 space-y-4">
          <TextField
            name="campaignId"
            type="hidden"
            defaultValue={campaign.id}
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Pilih Nominal Cepat
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {QUICK_AMOUNTS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={amount === String(preset) ? "primary" : "outline"}
                  onClick={() => setAmount(String(preset))}
                >
                  {formatRupiah(preset)}
                </Button>
              ))}
            </div>
          </div>

          <TextField
            id="donation-amount"
            name="amount"
            type="number"
            min={10000}
            step={5000}
            label="Nominal Donasi (Rupiah)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <SelectField
            id="donation-anonymous"
            name="isAnonymous"
            label="Tampilan Nama Donatur"
            options={ANON_OPTIONS}
            value={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.value)}
          />

          {isAnonymous === "false" ? (
            <TextField
              id="donation-name"
              name="donorName"
              label="Nama Donatur"
              placeholder="Contoh: H. Ahmad Fauzi"
              required
            />
          ) : (
            <TextField
              name="donorName"
              type="hidden"
              defaultValue="Hamba Allah"
            />
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="donation-email"
              name="donorEmail"
              type="email"
              label="Email (Opsional)"
              placeholder="donatur@email.com"
            />
            <TextField
              id="donation-phone"
              name="donorPhone"
              label="No. WhatsApp (Opsional)"
              placeholder="0812xxxxxxxx"
            />
          </div>

          <TextField
            id="donation-ref"
            name="paymentRef"
            label="Nomor Referensi / Bukti Transfer (Opsional)"
            placeholder="TRF-2026-XXXX"
          />

          <TextAreaField
            id="donation-prayer"
            name="prayer"
            label="Doa & Harapan (Opsional)"
            rows={2}
            placeholder="Semoga menjadi amal jariyah untuk keluarga..."
          />

          {state.message ? (
            <output
              className={`block rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                state.ok
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </output>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Tutup
            </Button>
            <Button type="submit" leftIcon={HandHeart} isLoading={isPending}>
              {isPending ? "Mengirim Donasi..." : "Kirim Donasi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
