import { getCmsContainer } from "@/core/di/container";
import { DonationSection } from "@/sections/donation/pages/DonationSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardCrowdfundingPage() {
  const actor = await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { crowdfundingRepository } = getCmsContainer();

  const [campaigns, donations] = await Promise.all([
    crowdfundingRepository.listCampaigns(false),
    crowdfundingRepository.listDonations({ limit: 50 }),
  ]);

  const canManage =
    actor.role === "SUPER_ADMIN" || actor.role === "ADMIN_LTMNU";

  return (
    <DonationSection
      campaigns={campaigns}
      donations={donations}
      canVerifyDonations={canManage}
      canManageCampaigns={canManage}
    />
  );
}
