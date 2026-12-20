"use client";

import { CalendarDays, Clock, MapPin } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { KOTA_TANGERANG_DISTRICTS } from "@/core/constants/tangerang-districts";
import type {
  ActivityFrequency,
  ActivityScheduleRecord,
} from "@/modules/program/domain/interfaces/ActivityScheduleInterfaces";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";

interface AgendaFilterTabsProps {
  readonly schedules: readonly ActivityScheduleRecord[];
}

const DISTRICT_FILTER_OPTIONS = [
  { value: "ALL", label: "Seluruh 13 Kecamatan" },
  ...KOTA_TANGERANG_DISTRICTS.map((d) => ({ value: d, label: `Kec. ${d}` })),
];

export function AgendaFilterTabs({ schedules }: AgendaFilterTabsProps) {
  const [frequency, setFrequency] = useState<ActivityFrequency>("DAILY");
  const [district, setDistrict] = useState("ALL");

  const filtered = schedules.filter((item) => {
    if (item.frequency !== frequency) {
      return false;
    }
    if (district !== "ALL" && item.districtName !== district) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={frequency === "DAILY" ? "primary" : "outline"}
            onClick={() => setFrequency("DAILY")}
          >
            Agenda Harian
          </Button>
          <Button
            type="button"
            variant={frequency === "MONTHLY" ? "primary" : "outline"}
            onClick={() => setFrequency("MONTHLY")}
          >
            Agenda Bulanan
          </Button>
        </div>

        <div className="w-full sm:w-64">
          <SelectField
            id="agenda-district-filter"
            label="Filter Kecamatan"
            options={DISTRICT_FILTER_OPTIONS}
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Belum ada agenda {frequency === "DAILY" ? "harian" : "bulanan"}{" "}
          terdaftar untuk wilayah ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              {item.coverImageUrl ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-emerald-950/5">
                  <Image
                    src={item.coverImageUrl}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="scale-110 object-cover opacity-40 blur-lg"
                  />
                  <Image
                    src={item.coverImageUrl}
                    alt={item.coverImageAlt ?? item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-[16/6] w-full items-center justify-center border-b border-slate-100 bg-gradient-to-br from-amber-50 to-slate-100 text-amber-700/60">
                  <CalendarDays size={28} aria-hidden="true" />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Kec. {item.districtName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <CalendarDays size={13} />
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(item.startDate))}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-950">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-emerald-700" />
                    <span>{item.location}</span>
                  </p>
                  <p className="flex items-center gap-1.5 font-medium text-emerald-800">
                    <Clock size={13} />
                    <span>{item.timeLabel}</span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
