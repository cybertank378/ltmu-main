import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import type { OrganizationProfileRecord } from "@/modules/organization/domain/interfaces/OrganizationProfileInterfaces";
import { OrgProfileManager } from "@/sections/organization/organisms/OrgProfileManager";

interface OrgProfileSectionProps {
  readonly profile: OrganizationProfileRecord | null;
  readonly boardMembers: readonly BoardMemberRecord[];
}

export function OrgProfileSection({
  profile,
  boardMembers,
}: OrgProfileSectionProps) {
  const uniqueDivisions = new Set(boardMembers.map((m) => m.division)).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
            Profil Lembaga &amp; Struktur Kepengurusan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Perbarui Visi, Misi, Nomor SK, Sekretariat, dan daftar pengurus per
            divisi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-ltmnu-200 bg-ltmnu-50 px-3 py-1 text-xs font-semibold text-ltmnu-900">
            {boardMembers.length} Pengurus
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
            {uniqueDivisions} Divisi
          </span>
        </div>
      </div>

      <OrgProfileManager profile={profile} boardMembers={boardMembers} />
    </div>
  );
}
