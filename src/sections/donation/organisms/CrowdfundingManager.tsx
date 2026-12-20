"use client";

import { CheckCircle2, HandHeart, Plus, XCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { formatRupiah } from "@/core/utils/Money";
import type {
  CrowdfundingCampaignRecord,
  DonationRecord,
} from "@/modules/donation/domain/interfaces/DonationInterfaces";
import {
  type CrowdfundingActionState,
  rejectDonationAction,
  saveCampaignAction,
  verifyDonationAction,
} from "@/modules/donation/presentation/actions/DonationActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CrowdfundingActionState = { ok: false, message: null };

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Aktif (ACTIVE)" },
  { value: "DRAFT", label: "Draft (DRAFT)" },
  { value: "COMPLETED", label: "Selesai (COMPLETED)" },
  { value: "CLOSED", label: "Ditutup (CLOSED)" },
] as const;

interface CrowdfundingManagerProps {
  readonly campaigns: readonly CrowdfundingCampaignRecord[];
  readonly donations: readonly DonationRecord[];
  readonly canVerifyDonations: boolean;
  readonly canManageCampaigns: boolean;
}

export function CrowdfundingManager({
  campaigns,
  donations,
  canVerifyDonations,
  canManageCampaigns,
}: CrowdfundingManagerProps) {
  const [activeTab, setActiveTab] = useState<"campaigns" | "donations">(
    canVerifyDonations ? "donations" : "campaigns",
  );
  const [campaignState, campaignAction, isSavingCampaign] = useActionState(
    saveCampaignAction,
    INITIAL_STATE,
  );
  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyDonationAction,
    INITIAL_STATE,
  );
  const [rejectState, rejectAction, isRejecting] = useActionState(
    rejectDonationAction,
    INITIAL_STATE,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={activeTab === "campaigns" ? "primary" : "outline"}
          leftIcon={HandHeart}
          onClick={() => setActiveTab("campaigns")}
        >
          Daftar Kampanye ({campaigns.length})
        </Button>
        <Button
          type="button"
          variant={activeTab === "donations" ? "primary" : "outline"}
          leftIcon={CheckCircle2}
          onClick={() => setActiveTab("donations")}
        >
          Verifikasi Donasi Masuk ({donations.length})
        </Button>
      </div>

      {activeTab === "campaigns" ? (
        <div className="space-y-6">
          {canManageCampaigns ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-950">
                Buat Kampanye Kemakmuran Masjid
              </h2>
              <form
                action={campaignAction}
                className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                <TextField
                  id="camp-title"
                  name="title"
                  label="Judul Kampanye"
                  placeholder="Pengadaan Karpet & Sound System Masjid Pelosok"
                  required
                />
                <TextField
                  id="camp-category"
                  name="category"
                  label="Kategori"
                  placeholder="Sarana Ibadah / Kafalah Marbot / Panel Surya"
                  required
                />
                <TextField
                  id="camp-target"
                  name="targetAmount"
                  type="number"
                  min={100000}
                  label="Target Dana (Rupiah)"
                  placeholder="25000000"
                  required
                />
                <SelectField
                  id="camp-status"
                  name="status"
                  label="Status"
                  defaultValue="ACTIVE"
                  options={STATUS_OPTIONS}
                />
                <TextField
                  id="camp-start"
                  name="startDate"
                  type="date"
                  label="Tanggal Mulai"
                  required
                />
                <TextField
                  id="camp-end"
                  name="endDate"
                  type="date"
                  label="Batas Akhir Kampanye"
                  required
                />
                <div className="md:col-span-2">
                  <TextAreaField
                    id="camp-summary"
                    name="summary"
                    label="Deskripsi Singkat"
                    rows={3}
                    required
                  />
                </div>
                {campaignState.message ? (
                  <output
                    className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
                      campaignState.ok
                        ? "bg-emerald-50 text-emerald-900"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {campaignState.message}
                  </output>
                ) : null}
                <div className="md:col-span-2 flex justify-end">
                  <Button
                    type="submit"
                    leftIcon={Plus}
                    isLoading={isSavingCampaign}
                  >
                    Simpan Kampanye
                  </Button>
                </div>
              </form>
            </section>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {campaigns.map((campaign) => (
              <article
                key={campaign.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    {campaign.status}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {campaign.category}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-950">
                  {campaign.title}
                </h3>
                <p className="mt-2 font-mono text-xs text-slate-700">
                  Terkumpul:{" "}
                  <strong>{formatRupiah(campaign.collectedAmount)}</strong> /{" "}
                  {formatRupiah(campaign.targetAmount)}
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {verifyState.message ? (
            <output
              className={`block rounded-lg px-4 py-2.5 text-xs font-medium ${
                verifyState.ok
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {verifyState.message}
            </output>
          ) : null}
          {rejectState.message ? (
            <output
              className={`block rounded-lg px-4 py-2.5 text-xs font-medium ${
                rejectState.ok
                  ? "bg-amber-50 text-amber-900"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {rejectState.message}
            </output>
          ) : null}

          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Donatur</TableHeaderCell>
                <TableHeaderCell>Kampanye</TableHeaderCell>
                <TableHeaderCell className="text-right">
                  Nominal
                </TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {donations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-slate-500">
                    Belum ada donasi masuk.
                  </TableCell>
                </TableRow>
              ) : (
                donations.map((donation) => (
                  <TableRow key={donation.id}>
                    <TableCell className="text-xs font-semibold text-slate-900">
                      {donation.donorName}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {donation.campaignTitle ??
                        donation.crowdfundingCampaignId}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-emerald-800">
                      {formatRupiah(donation.amount)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          donation.status === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-800"
                            : donation.status === "REJECTED"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {donation.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {canVerifyDonations && donation.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <form action={verifyAction}>
                            <TextField
                              name="donationId"
                              type="hidden"
                              defaultValue={donation.id}
                            />
                            <Button
                              type="submit"
                              size="sm"
                              leftIcon={CheckCircle2}
                              isLoading={isVerifying}
                            >
                              Verifikasi
                            </Button>
                          </form>
                          <form action={rejectAction}>
                            <TextField
                              name="donationId"
                              type="hidden"
                              defaultValue={donation.id}
                            />
                            <Button
                              type="submit"
                              size="sm"
                              variant="outline"
                              leftIcon={XCircle}
                              isLoading={isRejecting}
                            >
                              Tolak
                            </Button>
                          </form>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
