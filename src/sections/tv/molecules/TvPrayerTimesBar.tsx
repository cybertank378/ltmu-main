export interface PrayerTimeItem {
  readonly name: string;
  readonly time: string;
}

interface TvPrayerTimesBarProps {
  readonly items: readonly PrayerTimeItem[];
}

export function TvPrayerTimesBar({ items }: TvPrayerTimesBarProps) {
  return (
    <div className="grid grid-cols-3 gap-3 lg:grid-cols-6">
      {items.map((prayer) => (
        <div
          key={prayer.name}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-4 text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            {prayer.name}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-white lg:text-3xl">
            {prayer.time}
          </p>
        </div>
      ))}
    </div>
  );
}
