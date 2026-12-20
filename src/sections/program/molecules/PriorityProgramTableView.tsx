"use client";

import { Layers, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import type { PriorityProgramRecord } from "@/modules/program/domain/interfaces/PriorityProgramInterfaces";
import { PosterBackdropFrame } from "@/sections/program/atoms/PosterBackdropFrame";
import { Button } from "@/shared-ui/components/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface PriorityProgramTableViewProps {
  readonly programs: readonly PriorityProgramRecord[];
  readonly viewMode: "grid" | "table";
  readonly isLoading: boolean;
  readonly onEdit: (program: PriorityProgramRecord) => void;
  readonly onDelete: (id: string) => void;
}

export function PriorityProgramTableView({
  programs,
  viewMode,
  isLoading,
  onEdit,
  onDelete,
}: PriorityProgramTableViewProps) {
  if (programs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Layers
          size={32}
          className="mx-auto text-slate-300"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          Belum ada Program Prioritas
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Klik tombol &ldquo;Tambah Program&rdquo; untuk membuat program
          pertama.
        </p>
      </div>
    );
  }

  if (viewMode === "table") {
    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-24">Poster</TableHeaderCell>
              <TableHeaderCell>Program</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Progres</TableHeaderCell>
              <TableHeaderCell>Target Wilayah</TableHeaderCell>
              <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {programs.map((program) => (
              <TableRow key={program.id}>
                <TableCell>
                  <div className="relative h-12 w-16 overflow-hidden rounded-lg border border-slate-200 bg-emerald-950/5">
                    {program.coverImageUrl ? (
                      <Image
                        src={program.coverImageUrl}
                        alt={program.coverImageAlt ?? program.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-emerald-700/50">
                        <Layers size={16} aria-hidden="true" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-xs font-bold text-slate-950">
                    {program.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 max-w-md text-[11px] text-slate-500">
                    {program.summary}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {program.status}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs font-bold text-slate-700">
                  {program.progressPercent}%
                </TableCell>
                <TableCell className="text-xs text-slate-600">
                  {program.targetDistrict}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Pencil}
                      onClick={() => onEdit(program)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Trash2}
                      disabled={isLoading}
                      onClick={() => onDelete(program.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {programs.map((program) => (
        <article
          key={program.id}
          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <PosterBackdropFrame
            imageUrl={program.coverImageUrl}
            alt={program.coverImageAlt ?? program.title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
            className="aspect-[4/3] w-full"
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-emerald-700/60">
                <Layers size={28} aria-hidden="true" />
              </div>
            }
          />

          <div className="flex flex-1 flex-col justify-between p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {program.status}
                </span>
                <span className="font-mono text-xs font-bold text-slate-700">
                  {program.progressPercent}%
                </span>
              </div>
              <h3 className="line-clamp-2 text-sm font-bold text-slate-950">
                {program.title}
              </h3>
              <p className="line-clamp-2 text-xs text-slate-600">
                {program.summary}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Target: {program.targetDistrict}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={Pencil}
                onClick={() => onEdit(program)}
              >
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={Trash2}
                disabled={isLoading}
                onClick={() => onDelete(program.id)}
              >
                Hapus
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
