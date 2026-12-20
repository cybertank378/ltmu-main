"use client";

import { Pencil, Trash2 } from "lucide-react";
import { deleteBoardMemberAction } from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import { Button } from "@/shared-ui/components/Button";

export interface BoardMemberAdminCardProps {
  readonly member: BoardMemberRecord;
  readonly isEditing: boolean;
  readonly onEdit: (member: BoardMemberRecord) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "NU";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function BoardMemberAdminCard({
  member,
  isEditing,
  onEdit,
}: BoardMemberAdminCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-xs transition-colors ${
        isEditing
          ? "border-ltmnu-600 ring-2 ring-ltmnu-200"
          : "border-slate-200 hover:border-ltmnu-300"
      }`}
    >
      <div className="flex items-start gap-3.5">
        {member.photoUrl ? (
          // biome-ignore lint/performance/noImgElement: Dynamic R2 WebP board member avatar
          <img
            src={member.photoUrl}
            alt={member.photoAlt ?? member.name}
            className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ltmnu-200 bg-ltmnu-50 font-serif text-sm font-bold text-ltmnu-900">
            {getInitials(member.name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-ltmnu-50 px-2 py-0.5 text-[10px] font-bold text-ltmnu-900">
              {member.division}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              #{member.sortOrder}
            </span>
            {!member.isActive ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                Draft
              </span>
            ) : null}
          </div>
          <h3 className="mt-1.5 truncate text-sm font-bold text-slate-950">
            {member.name}
          </h3>
          <p className="truncate text-xs text-slate-600">{member.position}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <Button
          type="button"
          size="sm"
          variant="outline"
          leftIcon={Pencil}
          onClick={() => onEdit(member)}
        >
          Edit
        </Button>
        <form action={deleteBoardMemberAction}>
          <input type="hidden" name="id" value={member.id} />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            leftIcon={Trash2}
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
            aria-label={`Hapus ${member.name}`}
          >
            Hapus
          </Button>
        </form>
      </div>
    </article>
  );
}
