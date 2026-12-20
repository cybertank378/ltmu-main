import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import { BoardMemberManagerCard } from "@/sections/organization/molecules/BoardMemberManagerCard";
import { OrgProfileFormCard } from "@/sections/organization/molecules/OrgProfileFormCard";
import { OrgStructureMermaidCard } from "@/sections/organization/molecules/OrgStructureMermaidCard";

interface OrgProfileManagerProps {
  readonly profile: OrganizationProfileRecord | null;
  readonly boardMembers: readonly BoardMemberRecord[];
}

export function OrgProfileManager({
  profile,
  boardMembers,
}: OrgProfileManagerProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      <div className="xl:col-span-6">
        <OrgProfileFormCard profile={profile} />
      </div>
      <div className="space-y-6 xl:col-span-6">
        <BoardMemberManagerCard boardMembers={boardMembers} />
        <OrgStructureMermaidCard
          organizationName={profile?.name ?? "PC LTMNU Kota Tangerang"}
          boardMembers={boardMembers}
        />
      </div>
    </div>
  );
}
