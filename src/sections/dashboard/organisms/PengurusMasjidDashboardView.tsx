import { DashboardHeroCard } from "@/sections/dashboard/atoms/DashboardHeroCard";
import { DashboardStatsGrid } from "@/sections/dashboard/molecules/DashboardStatsGrid";
import { PremiumBridgeCard } from "@/sections/dashboard/molecules/PremiumBridgeCard";
import { buildPremiumSubdomainUrl } from "@/sections/dashboard/premiumBridge";

export interface PengurusMasjidDashboardViewProps {
  readonly userName: string;
  readonly masjidName: string;
  readonly isPremium: boolean;
  readonly subdomainSlug: string | null;
}

export function PengurusMasjidDashboardView({
  userName,
  masjidName,
  isPremium,
  subdomainSlug,
}: PengurusMasjidDashboardViewProps) {
  const premiumUrl = isPremium ? buildPremiumSubdomainUrl(subdomainSlug) : null;

  return (
    <div className="space-y-6">
      <DashboardHeroCard
        eyebrow="Dashboard Pengurus Masjid"
        title={masjidName}
        subtitle={`Assalamu'alaikum, ${userName}. Kelola profil masjid, bursa hibah barang, dan integrasi keuangan digital Anda.`}
        badgeLabel={
          isPremium && premiumUrl
            ? "Masjid Terverifikasi Premium"
            : "Paket Basic (Gratis)"
        }
        badgeTone={isPremium && premiumUrl ? "emerald" : "slate"}
      />

      <PremiumBridgeCard premiumUrl={premiumUrl} />

      <DashboardStatsGrid
        columns={3}
        items={[
          {
            label: "Status SSO",
            value: "Terhubung",
            helper: "Cookie lintas subdomain aktif",
          },
          {
            label: "Bursa Hibah Barang",
            value: "Aktif",
            helper: "Tawarkan atau klaim kebutuhan antar-masjid",
          },
          {
            label: "Subdomain Masjid",
            value: premiumUrl ? `${subdomainSlug}.ltmnu...` : "Belum Aktif",
            helper: premiumUrl
              ? "Wildcard SSL TLS 1.3"
              : "Tersedia di Paket Premium/Pro",
          },
        ]}
      />
    </div>
  );
}
