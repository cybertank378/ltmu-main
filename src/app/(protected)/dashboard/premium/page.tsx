import { PremiumEcosystemDashboard } from "@/sections/premium/organisms/PremiumEcosystemDashboard";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardPremiumPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Ekosistem Premium Masjid
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola Inventaris Hibah, Booking Fasilitas, Penukaran Kupon Kurban QR,
          dan Kalkulator ZISWAF.
        </p>
      </div>
      <PremiumEcosystemDashboard />
    </div>
  );
}
