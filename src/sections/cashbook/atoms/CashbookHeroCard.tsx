interface CashbookHeroCardProps {
  readonly label: string;
  readonly value: string;
}

export function CashbookHeroCard({ label, value }: CashbookHeroCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-mono text-xl font-bold text-slate-950">{value}</p>
    </div>
  );
}
