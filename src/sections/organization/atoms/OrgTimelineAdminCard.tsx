"use client";

import { Pencil, Trash2 } from "lucide-react";
import { deleteOrganizationTimelineAction } from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { OrganizationTimelineRecord } from "@/modules/organization/domain/interfaces/OrganizationTimelineInterfaces";
import { Button } from "@/shared-ui/components/Button";

export interface OrgTimelineAdminCardProps {
  readonly item: OrganizationTimelineRecord;
  readonly isEditing: boolean;
  readonly onEdit: (item: OrganizationTimelineRecord) => void;
}

export function OrgTimelineAdminCard({
  item,
  isEditing,
  onEdit,
}: OrgTimelineAdminCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-xs transition-colors ${
        isEditing
          ? "border-ltmnu-600 ring-2 ring-ltmnu-200"
          : "border-slate-200 hover:border-ltmnu-300"
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-sans text-2xl font-extrabold tracking-tight text-slate-950">
            {item.yearLabel}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              #{item.sortOrder}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                item.isActive
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {item.isActive ? "Aktif" : "Draft"}
            </span>
          </div>
        </div>

        <h3 className="text-xs font-extrabold uppercase tracking-wider text-ltmnu-800">
          {item.title}
        </h3>
        <p className="text-xs leading-relaxed text-slate-600">
          {item.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          leftIcon={Pencil}
          onClick={() => onEdit(item)}
        >
          Edit
        </Button>
        <form action={deleteOrganizationTimelineAction}>
          <input type="hidden" name="id" value={item.id} />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            leftIcon={Trash2}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
            aria-label={`Hapus tahap ${item.yearLabel}`}
          >
            Hapus
          </Button>
        </form>
      </div>
    </article>
  );
}
