import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import { BoardMemberManagerCard } from "@/sections/organization/molecules/BoardMemberManagerCard";
import { OrgProfileFormCard } from "@/sections/organization/molecules/OrgProfileFormCard";
import { OrgStructureChart } from "@/sections/organization/molecules/OrgStructureChart";

interface OrgProfileManagerProps {
  readonly profile: OrganizationProfileRecord | null;
  readonly boardMembers: readonly BoardMemberRecord[];
}

export function OrgProfileManager({
  profile,
  boardMembers,
}: OrgProfileManagerProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <OrgProfileFormCard profile={profile} />
        </div>
        <div className="xl:col-span-6">
          <BoardMemberManagerCard boardMembers={boardMembers} />
        </div>
      </div>

      <OrgStructureChart
        organizationName={profile?.name ?? "LTMNU Kota Tangerang"}
        periodLabel="Masa Khidmat 2026–2031"
        boardMembers={boardMembers}
        subtitle="Pratinjau langsung bagan hierarki yang tampil pada halaman publik /profil."
      />
    </div>
  );
}
