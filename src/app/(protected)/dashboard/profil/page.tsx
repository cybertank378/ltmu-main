import { getCmsContainer } from "@/core/di/container";
import { OrgProfileSection } from "@/sections/organization/pages/OrgProfileSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardProfilPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { organizationProfileRepository, boardMemberRepository } =
    getCmsContainer();

  const [profile, boardMembers] = await Promise.all([
    organizationProfileRepository.getDefault(),
    boardMemberRepository.listAll(),
  ]);

  return <OrgProfileSection profile={profile} boardMembers={boardMembers} />;
}
