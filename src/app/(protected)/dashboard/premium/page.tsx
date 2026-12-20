import { PremiumSection } from "@/sections/premium/pages/PremiumSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardPremiumPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  return <PremiumSection />;
}
