import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";
import { OrgTimelineManager } from "@/sections/organization/organisms/OrgTimelineManager";

interface OrgTimelineSectionProps {
  readonly items: readonly OrganizationTimelineRecord[];
}

export function OrgTimelineSection({ items }: OrgTimelineSectionProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Timeline Perubahan Organisasi
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola linimasa sejarah perubahan organisasi yang tampil di halaman
          Serambi sebelum bagian Program Strategis.
        </p>
      </div>
      <OrgTimelineManager items={items} />
    </div>
  );
}
