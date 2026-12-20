import { getCmsContainer } from "@/core/di/container";
import { GoodsHibahClaimsPanel } from "@/sections/crowdfunding/organisms/GoodsHibahClaimsPanel";
import { CrowdfundingManager } from "@/sections/donation/organisms/CrowdfundingManager";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardCrowdfundingPage() {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { crowdfundingRepository } = getCmsContainer();

  const [campaigns, donations] = await Promise.all([
    crowdfundingRepository.listCampaigns(false),
    crowdfundingRepository.listDonations({ limit: 50 }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Manajemen Crowdfunding &amp; Verifikasi Donasi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola kampanye kemakmuran masjid dan verifikasi donasi masuk secara
          atomik ke Buku Kas.
        </p>
      </div>
      <CrowdfundingManager
        campaigns={campaigns}
        donations={donations}
        canVerifyDonations={
          actor.role === "SUPER_ADMIN" || actor.role === "ADMIN_LTMNU"
        }
        canManageCampaigns={
          actor.role === "SUPER_ADMIN" || actor.role === "ADMIN_LTMNU"
        }
      />
      <GoodsHibahClaimsPanel />
    </div>
  );
}
