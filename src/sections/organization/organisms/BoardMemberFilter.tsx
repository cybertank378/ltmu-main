"use client";

import { useMemo, useState } from "react";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface BoardMemberFilterProps {
  readonly members: readonly BoardMemberRecord[];
}

export function BoardMemberFilter({ members }: BoardMemberFilterProps) {
  const divisions = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.division)));
    return ["ALL", ...unique];
  }, [members]);

  const [selectedDivision, setSelectedDivision] = useState("ALL");

  const filtered = useMemo(() => {
    if (selectedDivision === "ALL") {
      return members;
    }
    return members.filter((m) => m.division === selectedDivision);
  }, [members, selectedDivision]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {divisions.map((division) => (
          <Button
            key={division}
            type="button"
            size="sm"
            variant={selectedDivision === division ? "primary" : "outline"}
            onClick={() => setSelectedDivision(division)}
          >
            {division === "ALL" ? "Semua Divisi" : division}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Data struktur kepengurusan sedang diperbarui melalui Dashboard CMS.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => (
            <article
              key={member.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                {member.division}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-950">
                {member.name}
              </h3>
              <p className="text-xs font-semibold text-amber-700">
                {member.position}
              </p>
              {member.bio ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {member.bio}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
