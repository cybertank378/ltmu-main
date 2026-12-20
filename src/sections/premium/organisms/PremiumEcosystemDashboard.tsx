"use client";

import {
  Calculator,
  CalendarClock,
  Gift,
  QrCode,
  Send,
  Sparkles,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  calculateZakatFitrah,
  calculateZakatMal,
} from "@/modules/ziswaf/domain/zakatCalculator";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

type PremiumTab = "hibah" | "booking" | "qurban" | "ziswaf";

function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PremiumEcosystemDashboard() {
  const [activeTab, setActiveTab] = useState<PremiumTab>("hibah");
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  // Tab 1: Inventaris -> Hibah
  const [assetId, setAssetId] = useState("");
  const [hibahCampaignId, setHibahCampaignId] = useState("");
  const [hibahQty, setHibahQty] = useState("1");

  // Tab 2: Booking Fasilitas
  const [bookingMasjidId, setBookingMasjidId] = useState("default-masjid");
  const [facilityName, setFacilityName] = useState("Aula Utama Masjid");
  const [requesterName, setRequesterName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Tab 3: Redeem Kurban QR
  const [couponCode, setCouponCode] = useState("");
  const [qurbanMasjidId, setQurbanMasjidId] = useState("default-masjid");

  // Tab 4: ZISWAF Calculator
  const [fitrahMembers, setFitrahMembers] = useState("4");
  const [ricePrice, setRicePrice] = useState("15000");
  const [malAssets, setMalAssets] = useState("150000000");
  const [malDebt, setMalDebt] = useState("10000000");
  const [goldPrice, setGoldPrice] = useState("1450000");

  const fitrahResult = calculateZakatFitrah(
    Number(fitrahMembers) || 1,
    Number(ricePrice) || 0,
  );
  const malResult = calculateZakatMal(
    Number(malAssets) || 0,
    Number(malDebt) || 0,
    Number(goldPrice) || 0,
  );

  async function handlePublishHibah(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!assetId.trim()) {
      return;
    }
    setIsBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/premium/assets/${encodeURIComponent(assetId.trim())}/publish-hibah`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            campaignId: hibahCampaignId.trim(),
            qtyToPublish: Number(hibahQty) || 1,
          }),
        },
      );
      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: { message?: string };
      };
      setFeedback({
        ok: Boolean(res.ok && body.success),
        text:
          res.ok && body.success
            ? `Aset #${assetId.trim()} berhasil dipublikasikan ke Bursa Hibah.`
            : (body.error?.message ?? "Gagal mempublikasikan aset ke hibah."),
      });
    } catch {
      setFeedback({
        ok: false,
        text: "Gagal terhubung ke endpoint /api/premium/assets/[id]/publish-hibah.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleCreateBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/premium/bookings", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masjidId: bookingMasjidId.trim(),
          facilityName: facilityName.trim(),
          requesterName: requesterName.trim(),
          startTime: startTime || new Date().toISOString(),
          endTime: endTime || new Date(Date.now() + 7_200_000).toISOString(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: { message?: string };
      };
      setFeedback({
        ok: Boolean(res.ok && body.success),
        text:
          res.ok && body.success
            ? "Booking fasilitas berhasil dicatat."
            : (body.error?.message ?? "Gagal mencatat booking fasilitas."),
      });
    } catch {
      setFeedback({
        ok: false,
        text: "Gagal terhubung ke endpoint /api/premium/bookings.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  async function handleRedeemQurban(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/premium/qurban/redeem", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masjidId: qurbanMasjidId.trim(),
          couponCode: couponCode.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: { message?: string };
      };
      setFeedback({
        ok: Boolean(res.ok && body.success),
        text:
          res.ok && body.success
            ? `Kupon Kurban ${couponCode.trim()} berhasil ditukarkan.`
            : (body.error?.message ??
              "Kupon kurban tidak valid atau sudah dipakai."),
      });
    } catch {
      setFeedback({
        ok: false,
        text: "Gagal terhubung ke endpoint /api/premium/qurban/redeem.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={activeTab === "hibah" ? "primary" : "outline"}
          leftIcon={Gift}
          onClick={() => {
            setActiveTab("hibah");
            setFeedback(null);
          }}
        >
          Inventaris &amp; Hibah
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "booking" ? "primary" : "outline"}
          leftIcon={CalendarClock}
          onClick={() => {
            setActiveTab("booking");
            setFeedback(null);
          }}
        >
          Booking Fasilitas
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "qurban" ? "primary" : "outline"}
          leftIcon={QrCode}
          onClick={() => {
            setActiveTab("qurban");
            setFeedback(null);
          }}
        >
          Kurban QR
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "ziswaf" ? "primary" : "outline"}
          leftIcon={Calculator}
          onClick={() => {
            setActiveTab("ziswaf");
            setFeedback(null);
          }}
        >
          Kalkulator ZISWAF
        </Button>
      </div>

      {feedback ? (
        <output
          className={`block rounded-xl px-4 py-3 text-xs font-semibold ${
            feedback.ok
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </output>
      ) : null}

      {activeTab === "hibah" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-slate-950">
            Publikasi Inventaris Aset ke Bursa Hibah
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Ubah aset inventaris masjid yang layak pakai menjadi item kampanye
            Bursa Hibah Barang.
          </p>
          <form
            onSubmit={handlePublishHibah}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <TextField
              id="prem-asset-id"
              name="assetId"
              label="ID Aset Inventaris"
              placeholder="ast-..."
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              required
            />
            <TextField
              id="prem-campaign-id"
              name="campaignId"
              label="ID Kampanye Hibah Tujuan"
              placeholder="cmp-..."
              value={hibahCampaignId}
              onChange={(e) => setHibahCampaignId(e.target.value)}
              required
            />
            <TextField
              id="prem-qty"
              name="qtyToPublish"
              type="number"
              label="Jumlah Unit"
              value={hibahQty}
              onChange={(e) => setHibahQty(e.target.value)}
              required
            />
            <div className="sm:col-span-3 flex justify-end">
              <Button type="submit" leftIcon={Send} isLoading={isBusy}>
                Publikasikan ke Bursa Hibah
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {activeTab === "booking" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-slate-950">
            Manajemen Booking Fasilitas Masjid
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Catat pemesanan aula, ruang rapat, atau sarana ibadah dengan deteksi
            bentrok jadwal otomatis.
          </p>
          <form
            onSubmit={handleCreateBooking}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <TextField
              id="book-masjid"
              name="masjidId"
              label="ID Masjid"
              value={bookingMasjidId}
              onChange={(e) => setBookingMasjidId(e.target.value)}
              required
            />
            <TextField
              id="book-facility"
              name="facilityName"
              label="Nama Fasilitas"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              required
            />
            <TextField
              id="book-requester"
              name="requesterName"
              label="Nama Peminjam / Instansi"
              placeholder="Majelis Taklim / Panitia Pengajian"
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                id="book-start"
                name="startTime"
                type="datetime-local"
                label="Waktu Mulai"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
              <TextField
                id="book-end"
                name="endTime"
                type="datetime-local"
                label="Waktu Selesai"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" leftIcon={CalendarClock} isLoading={isBusy}>
                Simpan Jadwal Booking
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {activeTab === "qurban" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-lg font-bold text-slate-950">
            Penukaran Kupon Kurban QR (Idempoten)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Validasi dan tukarkan kupon distribusi daging kurban berbasis kode
            QR untuk mencegah penukaran ganda.
          </p>
          <form
            onSubmit={handleRedeemQurban}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <TextField
              id="qurban-masjid"
              name="masjidId"
              label="ID Masjid Penyelenggara"
              value={qurbanMasjidId}
              onChange={(e) => setQurbanMasjidId(e.target.value)}
              required
            />
            <TextField
              id="qurban-code"
              name="couponCode"
              label="Kode Kupon QR"
              placeholder="QRB-2026-XXXX"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              required
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" leftIcon={QrCode} isLoading={isBusy}>
                Redeem Kupon Kurban
              </Button>
            </div>
          </form>
        </section>
      ) : null}

      {activeTab === "ziswaf" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-slate-950">
              <Sparkles
                size={18}
                className="text-ltmnu-700"
                aria-hidden="true"
              />
              <span>Kalkulator Zakat Fitrah</span>
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <TextField
                id="zakat-members"
                name="membersCount"
                type="number"
                label="Jumlah Jiwa"
                value={fitrahMembers}
                onChange={(e) => setFitrahMembers(e.target.value)}
              />
              <TextField
                id="zakat-rice-price"
                name="ricePrice"
                type="number"
                label="Harga Beras / Kg (Rp)"
                value={ricePrice}
                onChange={(e) => setRicePrice(e.target.value)}
              />
            </div>
            <div className="mt-5 rounded-xl border border-ltmnu-200 bg-ltmnu-50 p-4">
              <p className="text-xs font-semibold text-ltmnu-900">
                Total Kewajiban ({fitrahResult.membersCount} jiwa)
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-ltmnu-950">
                {fitrahResult.riceKgTotal} kg beras ·{" "}
                {formatIdr(fitrahResult.moneyEquivalentIdr)}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-slate-950">
              <Calculator
                size={18}
                className="text-amber-700"
                aria-hidden="true"
              />
              <span>Kalkulator Zakat Maal (2,5%)</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <TextField
                id="zakat-assets"
                name="totalAssets"
                type="number"
                label="Total Harta (Rp)"
                value={malAssets}
                onChange={(e) => setMalAssets(e.target.value)}
              />
              <TextField
                id="zakat-debt"
                name="shortTermDebt"
                type="number"
                label="Utang Jatuh Tempo (Rp)"
                value={malDebt}
                onChange={(e) => setMalDebt(e.target.value)}
              />
              <TextField
                id="zakat-gold"
                name="goldPrice"
                type="number"
                label="Harga Emas / gr (Rp)"
                value={goldPrice}
                onChange={(e) => setGoldPrice(e.target.value)}
              />
            </div>
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold text-amber-900">
                Harta Bersih: {formatIdr(malResult.netWealthIdr)} · Nisab (85g):{" "}
                {formatIdr(malResult.nisabIdr)}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-amber-950">
                {malResult.isObligated
                  ? `Wajib Zakat: ${formatIdr(malResult.zakatDueIdr)}`
                  : "Belum Mencapai Nisab"}
              </p>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
