interface DirectoryHeroCardProps {
  readonly label: string;
  readonly value: number;
}

export function DirectoryHeroCard({ label, value }: DirectoryHeroCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 font-mono text-2xl font-bold text-ltmnu-950">
        {value}
      </dd>
    </div>
  );
}
