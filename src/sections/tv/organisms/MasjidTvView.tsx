"use client";

import { useEffect, useState } from "react";
import { useTvSummaryApi } from "@/modules/operations/presentation/hooks/useTvSummaryApi";
import { TvClockDisplay } from "@/sections/tv/atoms/TvClockDisplay";
import { TvBalanceGrid } from "@/sections/tv/molecules/TvBalanceGrid";
import {
  type PrayerTimeItem,
  TvPrayerTimesBar,
} from "@/sections/tv/molecules/TvPrayerTimesBar";

const DEFAULT_TANGERANG_PRAYER_TIMES: readonly PrayerTimeItem[] = [
  { name: "Subuh", time: "04:15" },
  { name: "Terbit", time: "05:35" },
  { name: "Dzuhur", time: "11:52" },
  { name: "Ashar", time: "15:18" },
  { name: "Maghrib", time: "18:05" },
  { name: "Isya", time: "19:20" },
];

export interface TvBalancesState {
  readonly masjidName: string;
  readonly operasionalBalance: number;
  readonly pembangunanBalance: number;
  readonly yatimBalance: number;
  readonly sosialBalance: number;
  readonly runningText: string;
}

interface MasjidTvViewProps {
  readonly masjidId?: string;
  readonly initialData: TvBalancesState;
}

export function MasjidTvView({ masjidId, initialData }: MasjidTvViewProps) {
  const { fetchTvSummary } = useTvSummaryApi();
  const [clockText, setClockText] = useState("--:--:-- WIB");
  const [iqamahCountdownSeconds, setIqamahCountdownSeconds] = useState(600);
  const [tvData, setTvData] = useState<TvBalancesState>(initialData);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    });

    const updateClock = () => {
      setClockText(`${formatter.format(new Date())} WIB`);
      setIqamahCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 600));
    };

    updateClock();
    const clockTimer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    let active = true;

    const refreshSummary = async () => {
      const latest = await fetchTvSummary(masjidId);
      if (active && latest) {
        setTvData(latest);
      }
    };

    const pollTimer = window.setInterval(() => {
      void refreshSummary();
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, [fetchTvSummary, masjidId]);

  const countdownMin = String(Math.floor(iqamahCountdownSeconds / 60)).padStart(
    2,
    "0",
  );
  const countdownSec = String(iqamahCountdownSeconds % 60).padStart(2, "0");

  return (
    <div className="flex min-h-screen w-full flex-col justify-between bg-slate-950 p-6 text-white lg:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/30 pb-6">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
            Display Informasi Masjid • LTMNU Kota Tangerang
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white lg:text-5xl">
            {tvData.masjidName}
          </h1>
        </div>
        <TvClockDisplay
          clockText={clockText}
          countdownText={`${countdownMin}:${countdownSec}`}
        />
      </header>

      <main className="my-8 grid flex-1 grid-cols-1 gap-6 lg:grid-cols-12">
        <TvBalanceGrid
          operasionalBalance={tvData.operasionalBalance}
          pembangunanBalance={tvData.pembangunanBalance}
          yatimBalance={tvData.yatimBalance}
          sosialBalance={tvData.sosialBalance}
        />

        <section
          aria-label="Poster Informasi & Kajian"
          className="flex flex-col justify-between rounded-2xl border border-emerald-500/25 bg-emerald-950/60 p-8 lg:col-span-5"
        >
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-300">
              Agenda Kajian &amp; Layanan
            </p>
            <h2 className="mt-3 text-2xl font-bold leading-snug text-white lg:text-3xl">
              Kajian Rutin Ahlussunnah wal Jamaah &amp; Transparansi Kas Jumat
            </h2>
            <p className="mt-4 text-base leading-relaxed text-emerald-100/90 lg:text-lg">
              Salurkan infak terbaik Anda melalui QRIS resmi masjid yang
              terverifikasi otomatis ke buku kas digital LTMNU Kota Tangerang.
            </p>
          </div>
          <p className="mt-6 text-sm font-medium text-emerald-300">
            Pembaruan saldo kas otomatis setiap 60 detik
          </p>
        </section>
      </main>

      <footer className="space-y-4">
        <TvPrayerTimesBar items={DEFAULT_TANGERANG_PRAYER_TIMES} />
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-900/50 px-5 py-3 text-base font-medium text-emerald-100 lg:text-lg">
          {tvData.runningText}
        </div>
      </footer>
    </div>
  );
}
