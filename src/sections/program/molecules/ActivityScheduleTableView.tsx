"use client";

import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import type { ActivityScheduleRecord } from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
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

interface ActivityScheduleTableViewProps {
  readonly schedules: readonly ActivityScheduleRecord[];
  readonly viewMode: "grid" | "table";
  readonly isLoading: boolean;
  readonly onEdit: (schedule: ActivityScheduleRecord) => void;
  readonly onDelete: (id: string) => void;
}

export function ActivityScheduleTableView({
  schedules,
  viewMode,
  isLoading,
  onEdit,
  onDelete,
}: ActivityScheduleTableViewProps) {
  if (schedules.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <CalendarDays
          size={32}
          className="mx-auto text-slate-300"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          Belum ada Agenda Kegiatan
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Klik tombol &ldquo;Tambah Agenda&rdquo; untuk menambahkan jadwal
          kegiatan.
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
              <TableHeaderCell>Kegiatan</TableHeaderCell>
              <TableHeaderCell>Frekuensi</TableHeaderCell>
              <TableHeaderCell>Kecamatan</TableHeaderCell>
              <TableHeaderCell>Waktu</TableHeaderCell>
              <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {schedules.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="relative h-12 w-16 overflow-hidden rounded-lg border border-slate-200 bg-emerald-950/5">
                    {item.coverImageUrl ? (
                      <Image
                        src={item.coverImageUrl}
                        alt={item.coverImageAlt ?? item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-amber-700/50">
                        <CalendarDays size={16} aria-hidden="true" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-xs font-bold text-slate-950">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.location}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    {item.frequency === "DAILY" ? "Harian" : "Bulanan"}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-600">
                  Kec. {item.districtName}
                </TableCell>
                <TableCell className="text-xs font-medium text-emerald-800">
                  {item.timeLabel}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Pencil}
                      onClick={() => onEdit(item)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={Trash2}
                      disabled={isLoading}
                      onClick={() => onDelete(item.id)}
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
      {schedules.map((item) => (
        <article
          key={item.id}
          className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <PosterBackdropFrame
            imageUrl={item.coverImageUrl}
            alt={item.coverImageAlt ?? item.title}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
            className="aspect-[4/3] w-full"
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-50 to-slate-100 text-amber-700/60">
                <CalendarDays size={28} aria-hidden="true" />
              </div>
            }
          />

          <div className="flex flex-1 flex-col justify-between p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  {item.frequency === "DAILY" ? "Harian" : "Bulanan"}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Kec. {item.districtName}
                </span>
              </div>
              <h3 className="line-clamp-2 text-sm font-bold text-slate-950">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600">{item.location}</p>
              <p className="text-xs font-medium text-emerald-800">
                {item.timeLabel}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={Pencil}
                onClick={() => onEdit(item)}
              >
                Edit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={Trash2}
                disabled={isLoading}
                onClick={() => onDelete(item.id)}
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
