import { Card } from "@/shared-ui/components/Card";

interface PremiumBridgeCardProps {
  readonly premiumUrl: string | null;
}

export function PremiumBridgeCard({ premiumUrl }: PremiumBridgeCardProps) {
  return (
    <Card className="border-ltmnu-800/30 bg-ltmnu-50/60">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-ltmnu-800">
            {premiumUrl
              ? "Akses Langsung SSO Keuangan Premium"
              : "Tingkatkan ke Ekosistem Masjid Premium"}
          </p>
          <h2 className="text-lg font-bold text-slate-900">
            {premiumUrl
              ? "Subdomain Keuangan & Operasional Masjid Aktif"
              : "Aktifkan Subdomain Khusus & Buku Kas Transparan"}
          </h2>
          <p className="max-w-2xl text-sm text-slate-700">
            {premiumUrl
              ? `Sesi SSO Anda otomatis aktif di ${premiumUrl} tanpa perlu login ulang. Kelola multi-kas, laporan Jumat, ZISWAF, Kurban QR, dan Display TV.`
              : "Dapatkan subdomain [slug].ltmnukotatangerang.com, manajemen multi-kas (Operasional, Pembangunan, Yatim, Sosial), QRIS Dinamis, dan Display TV Masjid."}
          </p>
        </div>

        {premiumUrl ? (
          <a
            href={premiumUrl}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-ltmnu-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ltmnu-900"
          >
            Buka Keuangan Premium →
          </a>
        ) : (
          <a
            href="https://takmirdigital.ltmnukotatangerang.com"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-ltmnu-800 bg-white px-5 py-2.5 text-sm font-semibold text-ltmnu-900 transition-colors hover:bg-ltmnu-100"
          >
            Pelajari Paket Premium
          </a>
        )}
      </div>
    </Card>
  );
}
