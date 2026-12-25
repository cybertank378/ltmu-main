import { getCmsContainer } from "@/core/di/container";
import { OrgTimelineSection } from "@/sections/organization/pages/OrgTimelineSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardTimelinePage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { organizationTimelineRepository } = getCmsContainer();
  const items = await organizationTimelineRepository.seedDefaultsIfEmpty();

  return <OrgTimelineSection items={items} />;
}
