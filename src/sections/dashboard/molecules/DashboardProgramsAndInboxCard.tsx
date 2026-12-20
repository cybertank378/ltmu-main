"use client";

import { CalendarRange, Mail, MapPin, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type {
  DashboardInboxItem,
  DashboardProgramItem,
} from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface DashboardProgramsAndInboxCardProps {
  readonly programs: readonly DashboardProgramItem[];
  readonly inbox: readonly DashboardInboxItem[];
}

const PROGRAM_STATUS_LABEL: Readonly<Record<string, string>> = {
  ONGOING: "Sedang Berjalan",
  UPCOMING: "Akan Datang",
  COMPLETED: "Selesai",
};

const INBOX_CATEGORY_LABEL: Readonly<Record<string, string>> = {
  TAKMIR_REGISTRATION: "Pendaftaran Takmir",
  PARTNERSHIP: "Kemitraan",
  GENERAL: "Umum",
};

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function DashboardProgramsAndInboxCard({
  programs,
  inbox,
}: DashboardProgramsAndInboxCardProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Program Prioritas */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <DashboardSectionHeader
          title="Program Prioritas LTMNU"
          subtitle="Progres capaian program kerja unggulan lintas kecamatan di Kota Tangerang."
          icon={CalendarRange}
          actionLabel="Kelola Program"
          actionHref="/dashboard/program"
        />

        {programs.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada Program Prioritas terdaftar
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Tambahkan program kerja unggulan agar tampil di halaman Serambi
              dan Program Kegiatan publik.
            </p>
            <Button
              type="button"
              size="sm"
              leftIcon={Plus}
              onClick={() => router.push("/dashboard/program")}
              className="mt-4"
            >
              Tambah Program Prioritas
            </Button>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {programs.map((program) => (
              <li
                key={program.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {program.title}
                    </p>
                    {program.targetDistrict ? (
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPin size={12} aria-hidden="true" />
                        <span>Kec. {program.targetDistrict}</span>
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-full border border-ltmnu-200 bg-ltmnu-50 px-2.5 py-0.5 text-[11px] font-semibold text-ltmnu-900">
                    {PROGRAM_STATUS_LABEL[program.status] ?? program.status}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-ltmnu-700"
                      style={{
                        width: `${Math.max(0, Math.min(100, program.progress))}%`,
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                    {program.progress}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Kotak Masuk & Pendaftaran Takmir */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <DashboardSectionHeader
          title="Kotak Masuk & Pendaftaran Takmir"
          subtitle="Pesan publik terbaru dan permohonan pendaftaran pengurus masjid."
          icon={Mail}
          actionLabel="Buka Kotak Masuk"
          actionHref="/dashboard/kotak-masuk"
        />

        {inbox.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Kotak masuk masih kosong
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Pesan dari formulir halaman Kontak dan Pendaftaran Takmir Masjid
              akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {inbox.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.senderName}
                    </p>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {INBOX_CATEGORY_LABEL[item.category] ?? item.category}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {item.subject}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.status === "NEW"
                        ? "bg-amber-100 text-amber-900"
                        : item.status === "REPLIED"
                          ? "bg-ltmnu-100 text-ltmnu-900"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatShortDate(item.createdAtIso)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
