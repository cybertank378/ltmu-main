"use client";

import { ArrowUpRight, Landmark, PackageCheck, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared-ui/components/Button";

export function PortalServicesSection() {
  const router = useRouter();

  return (
    <section
      id="layanan"
      aria-labelledby="services-heading"
      className="space-y-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-ltmnu-800">
          Ekosistem Layanan LTMNU
        </p>
        <h2
          id="services-heading"
          className="font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
        >
          Infrastruktur Digital Terpadu untuk Pengurus &amp; Jamaah
        </h2>
      </div>

      {/* Flagship Full-Width Asymmetric Institutional Feature */}
      <article className="grid grid-cols-1 gap-6 rounded-2xl border border-ltmnu-800/20 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ltmnu-800">
            <Wallet size={16} aria-hidden="true" />
            <span>Layanan Unggulan • Paket Premium &amp; Pro</span>
          </div>
          <h3 className="text-xl font-bold text-slate-950 sm:text-2xl">
            Subdomain Keuangan Masjid, QRIS Dinamis &amp; Display TV 16:9
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Setiap masjid terverifikasi mendapatkan subdomain khusus{" "}
            <span className="font-mono font-semibold text-ltmnu-900">
              [slug-masjid].ltmnukotatangerang.com
            </span>{" "}
            untuk pencatatan 4 dompet kas (Operasional, Pembangunan, Yatim,
            Sosial), cetak laporan mading Jumat, ZISWAF, kupon Kurban QR, hingga
            layar Display TV Masjid real-time.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row lg:col-span-4 lg:flex-col">
          <Button
            type="button"
            fullWidth
            rightIcon={ArrowUpRight}
            onClick={() => router.push("/login")}
          >
            Aktifkan via Dashboard SSO
          </Button>
          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={() => router.push("/tv")}
          >
            Pratinjau Display TV Masjid
          </Button>
        </div>
      </article>

      {/* Two Supporting Institutional Pillars */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ltmnu-50 text-ltmnu-800">
              <PackageCheck size={20} aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">
              Hybrid Crowdfunding &amp; Bursa Hibah Barang Antar-Masjid
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Masjid yang memiliki kelebihan sarana ibadah (sajadah, karpet,
              sound system) dapat menghibahkannya ke mushola yang membutuhkan
              dengan pengurangan stok atomik dan berita acara serah terima
              terdokumentasi.
            </p>
          </div>
          <div className="mt-5 border-t border-slate-100 pt-4 text-xs font-semibold text-ltmnu-800">
            Terhubung 1-Klik dari Inventaris Aset Masjid
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ltmnu-50 text-ltmnu-800">
              <Landmark size={20} aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">
              Direktori Resmi 13 Kecamatan &amp; Akreditasi 28 Indikator
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Basis data terverifikasi mencakup 104 kelurahan di Kota Tangerang,
              dilengkapi pemetaan 56 fasilitas standar serta ekspor CSV UTF-8
              BOM siap buka di Microsoft Excel untuk pelaporan wilayah.
            </p>
          </div>
          <div className="mt-5 border-t border-slate-100 pt-4 text-xs font-semibold text-ltmnu-800">
            Data Publik Ter-cache &amp; Terbuka untuk Jamaah
          </div>
        </article>
      </div>
    </section>
  );
}
