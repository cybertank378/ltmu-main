interface TvClockDisplayProps {
  readonly clockText: string;
  readonly countdownText: string;
}

export function TvClockDisplay({
  clockText,
  countdownText,
}: TvClockDisplayProps) {
  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/80 px-6 py-4 text-right">
      <p className="font-mono text-3xl font-bold tracking-wider text-emerald-300 lg:text-5xl">
        {clockText}
      </p>
      <p className="mt-1 text-sm font-semibold text-amber-300">
        Menuju Iqamah: {countdownText}
      </p>
    </div>
  );
}
