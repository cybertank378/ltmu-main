interface ContentHeroCardProps {
  readonly label: string;
  readonly value: string;
}

export function ContentHeroCard({ label, value }: ContentHeroCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-mono text-2xl font-bold text-slate-950">
        {value}
      </p>
    </div>
  );
}
