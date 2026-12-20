"use client";

import {
  CheckCircle2,
  FileDown,
  Handshake,
  PackageCheck,
  XCircle,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  approveGoodsClaimSchema,
  confirmHandoverSchema,
} from "@/modules/crowdfunding/infrastructure/validators/crowdfundingValidators";
import {
  type ClaimDecision,
  type HandoverProofMimeType,
  useCrowdfundingApi,
} from "@/modules/crowdfunding/presentation/hooks/useCrowdfundingApi";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

interface ApiFeedback {
  readonly ok: boolean;
  readonly text: string;
}

type ClaimStatusLabel = "PENDING" | "APPROVED" | "REJECTED" | "HANDED_OVER";

type PendingConfirmAction =
  | { readonly type: "decision"; readonly decision: ClaimDecision }
  | { readonly type: "handover" }
  | null;

const MIME_TYPE_OPTIONS = [
  { value: "application/pdf", label: "PDF (application/pdf)" },
  { value: "image/webp", label: "WebP (image/webp)" },
  { value: "image/jpeg", label: "JPEG (image/jpeg)" },
  { value: "image/png", label: "PNG (image/png)" },
] as const;

const STATUS_META: Readonly<
  Record<ClaimStatusLabel, { readonly label: string; readonly cls: string }>
> = {
  PENDING: {
    label: "Menunggu Persetujuan",
    cls: "border-amber-200 bg-amber-50 text-amber-900",
  },
  APPROVED: {
    label: "Disetujui",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  REJECTED: {
    label: "Ditolak",
    cls: "border-red-200 bg-red-50 text-red-700",
  },
  HANDED_OVER: {
    label: "Diserahterimakan",
    cls: "border-sky-200 bg-sky-50 text-sky-900",
  },
};

export function GoodsHibahClaimsPanel() {
  const { isLoading, approveClaim, confirmHandover, openPrivateDocument } =
    useCrowdfundingApi();

  const [claimId, setClaimId] = useState("");
  const [proofStoragePath, setProofStoragePath] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [proofMimeType, setProofMimeType] =
    useState<HandoverProofMimeType>("application/pdf");
  const [privateDocId, setPrivateDocId] = useState("");
  const [lastStatus, setLastStatus] = useState<ClaimStatusLabel>("PENDING");
  const [pendingAction, setPendingAction] =
    useState<PendingConfirmAction>(null);
  const [feedback, setFeedback] = useState<ApiFeedback | null>(null);
  const [docFeedback, setDocFeedback] = useState<ApiFeedback | null>(null);

  function requestDecisionConfirm(
    decision: ClaimDecision,
    event?: FormEvent<HTMLFormElement>,
  ) {
    event?.preventDefault();
    setFeedback(null);
    if (!claimId.trim()) {
      setFeedback({ ok: false, text: "Masukkan ID Klaim terlebih dahulu." });
      return;
    }
    const parsed = approveGoodsClaimSchema.safeParse({ decision });
    if (!parsed.success) {
      setFeedback({
        ok: false,
        text: parsed.error.issues[0]?.message ?? "Keputusan tidak valid.",
      });
      return;
    }
    setPendingAction({ type: "decision", decision: parsed.data.decision });
  }

  function requestHandoverConfirm() {
    setFeedback(null);
    if (!claimId.trim()) {
      setFeedback({ ok: false, text: "Masukkan ID Klaim terlebih dahulu." });
      return;
    }
    const parsed = confirmHandoverSchema.safeParse({
      proofStoragePath: proofStoragePath.trim(),
      proofFileName: proofFileName.trim(),
      proofMimeType,
    });
    if (!parsed.success) {
      setFeedback({
        ok: false,
        text:
          parsed.error.issues[0]?.message ??
          "Lengkapi path, nama file, dan tipe MIME bukti serah terima.",
      });
      return;
    }
    setPendingAction({ type: "handover" });
  }

  async function executePendingAction() {
    if (!pendingAction) {
      return;
    }
    const current = pendingAction;
    setPendingAction(null);
    setFeedback(null);

    if (current.type === "decision") {
      const result = await approveClaim(claimId, current.decision);
      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.errorMessage ?? "Gagal memproses keputusan klaim hibah.",
        });
        return;
      }
      if (current.decision === "APPROVE") {
        setLastStatus("APPROVED");
        setFeedback({
          ok: true,
          text: `Klaim hibah #${claimId.trim()} berhasil disetujui.`,
        });
      } else {
        setLastStatus("REJECTED");
        setFeedback({
          ok: true,
          text: `Klaim hibah #${claimId.trim()} telah ditolak.`,
        });
      }
      return;
    }

    const result = await confirmHandover(claimId, {
      proofStoragePath: proofStoragePath.trim(),
      proofFileName: proofFileName.trim(),
      proofMimeType,
    });
    if (!result.ok) {
      setFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal mengonfirmasi serah terima.",
      });
      return;
    }
    setLastStatus("HANDED_OVER");
    setFeedback({
      ok: true,
      text: `Serah terima klaim #${claimId.trim()} berhasil dikonfirmasi.`,
    });
  }

  async function handleDownloadPrivateDocument() {
    setDocFeedback(null);
    if (!privateDocId.trim()) {
      setDocFeedback({
        ok: false,
        text: "Masukkan ID dokumen privat terlebih dahulu.",
      });
      return;
    }
    const result = await openPrivateDocument(privateDocId);
    if (!result.ok) {
      setDocFeedback({
        ok: false,
        text: result.errorMessage ?? "Gagal membuka dokumen privat.",
      });
      return;
    }
    setDocFeedback({
      ok: true,
      text: `Dokumen privat #${privateDocId.trim()} berhasil dibuka di tab baru.`,
    });
  }

  const badge = STATUS_META[lastStatus];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
            <PackageCheck size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-950">
              Bursa Hibah Barang &amp; Berita Acara Privat
            </h2>
            <p className="text-xs text-slate-500">
              Setujui atau tolak klaim hibah barang, konfirmasi serah terima
              beserta bukti berita acara, dan akses dokumen privat terproteksi.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold ${badge.cls}`}
        >
          Status: {badge.label}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={(event) => requestDecisionConfirm("APPROVE", event)}
          className="space-y-4 lg:col-span-7"
        >
          <TextField
            id="hibah-claim-id"
            name="claimId"
            label="ID Klaim Hibah Barang"
            placeholder="Contoh: clm-..."
            value={claimId}
            onChange={(e) => setClaimId(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="hibah-proof-path"
              name="proofStoragePath"
              label="Path Bukti Serah Terima"
              placeholder="private/berita-acara/ba-001.pdf"
              value={proofStoragePath}
              onChange={(e) => setProofStoragePath(e.target.value)}
            />
            <TextField
              id="hibah-proof-name"
              name="proofFileName"
              label="Nama File Bukti"
              placeholder="berita-acara-001.pdf"
              value={proofFileName}
              onChange={(e) => setProofFileName(e.target.value)}
            />
          </div>

          <SelectField
            id="hibah-proof-mime"
            name="proofMimeType"
            label="Tipe MIME Bukti Serah Terima"
            value={proofMimeType}
            onChange={(e) =>
              setProofMimeType(e.target.value as HandoverProofMimeType)
            }
            options={MIME_TYPE_OPTIONS}
          />

          {feedback ? (
            <output
              className={`block rounded-lg px-3.5 py-2 text-xs font-semibold ${
                feedback.ok
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {feedback.text}
            </output>
          ) : null}

          {pendingAction ? (
            <div
              role="alertdialog"
              aria-labelledby="hibah-confirm-title"
              className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
            >
              <p
                id="hibah-confirm-title"
                className="text-xs font-bold text-amber-950"
              >
                {pendingAction.type === "handover"
                  ? `Konfirmasi serah terima barang untuk klaim #${claimId.trim()}?`
                  : pendingAction.decision === "APPROVE"
                    ? `Setujui klaim hibah #${claimId.trim()}?`
                    : `Tolak klaim hibah #${claimId.trim()}?`}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  isLoading={isLoading}
                  onClick={() => void executePendingAction()}
                >
                  Ya, Lanjutkan
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPendingAction(null)}
                >
                  Batal
                </Button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" leftIcon={CheckCircle2} isLoading={isLoading}>
              Setujui Klaim
            </Button>
            <Button
              type="button"
              variant="outline"
              leftIcon={XCircle}
              isLoading={isLoading}
              onClick={() => requestDecisionConfirm("REJECT")}
            >
              Tolak Klaim
            </Button>
            <Button
              type="button"
              variant="outline"
              leftIcon={Handshake}
              isLoading={isLoading}
              onClick={requestHandoverConfirm}
            >
              Konfirmasi Serah Terima
            </Button>
          </div>
        </form>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ltmnu-900">
            Akses Dokumen Privat Terproteksi
          </p>
          <p className="text-xs text-slate-600">
            Pratinjau atau unduh berkas berita acara privat melalui jalur
            streaming <code>/api/files/[documentId]</code> yang terproteksi
            RBAC.
          </p>
          <TextField
            id="private-doc-id"
            name="privateDocId"
            label="ID Dokumen Privat"
            placeholder="Masukkan ID dokumen..."
            value={privateDocId}
            onChange={(e) => setPrivateDocId(e.target.value)}
          />
          {docFeedback ? (
            <output
              className={`block rounded-lg px-3 py-2 text-xs font-semibold ${
                docFeedback.ok
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {docFeedback.text}
            </output>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={FileDown}
            isLoading={isLoading}
            onClick={() => void handleDownloadPrivateDocument()}
            disabled={!privateDocId.trim()}
          >
            Pratinjau / Unduh Dokumen
          </Button>
        </div>
      </div>
    </section>
  );
}
