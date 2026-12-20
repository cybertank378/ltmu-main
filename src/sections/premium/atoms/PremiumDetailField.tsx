interface PremiumDetailFieldProps {
  readonly label: string;
  readonly value: string;
}

export function PremiumDetailField({ label, value }: PremiumDetailFieldProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ltmnu-800">
        {label}
      </p>
      <p className="mt-1 text-xs text-slate-600">{value}</p>
    </div>
  );
}
