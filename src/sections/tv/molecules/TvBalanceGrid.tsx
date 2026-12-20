interface TvBalanceGridProps {
  readonly operasionalBalance: number;
  readonly pembangunanBalance: number;
  readonly yatimBalance: number;
  readonly sosialBalance: number;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function TvBalanceGrid({
  operasionalBalance,
  pembangunanBalance,
  yatimBalance,
  sosialBalance,
}: TvBalanceGridProps) {
  return (
    <section
      aria-label="Saldo Multi-Kas Real-Time"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Kas Operasional
        </p>
        <p className="mt-3 text-3xl font-extrabold text-emerald-300 lg:text-4xl">
          {formatRupiah(operasionalBalance)}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Kas Pembangunan
        </p>
        <p className="mt-3 text-3xl font-extrabold text-white lg:text-4xl">
          {formatRupiah(pembangunanBalance)}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Kas Santunan Yatim
        </p>
        <p className="mt-3 text-3xl font-extrabold text-amber-300 lg:text-4xl">
          {formatRupiah(yatimBalance)}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Kas Sosial &amp; Dakwah
        </p>
        <p className="mt-3 text-3xl font-extrabold text-sky-300 lg:text-4xl">
          {formatRupiah(sosialBalance)}
        </p>
      </div>
    </section>
  );
}
