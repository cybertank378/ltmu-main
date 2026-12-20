import { Building2, MapPin } from "lucide-react";

export interface DirectoryItem {
  readonly id: string;
  readonly name: string;
  readonly type: "MASJID" | "MUSHOLA";
  readonly tipologi: string | null;
  readonly address: string;
  readonly districtName: string;
  readonly villageName: string;
  readonly capacity: number | null;
  readonly isPremium: boolean;
}

interface DirectoryTableViewProps {
  readonly items: readonly DirectoryItem[];
  readonly isLoading: boolean;
}

export function DirectoryTableView({
  items,
  isLoading,
}: DirectoryTableViewProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Memuat direktori masjid Kota Tangerang...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        Belum ada data masjid atau mushola yang sesuai filter pencarian.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article
          key={item.id}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-ltmnu-50 px-2.5 py-0.5 text-[11px] font-bold text-ltmnu-900">
                <Building2 size={12} aria-hidden="true" />
                {item.type}
              </span>
              {item.isPremium ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  Terverifikasi
                </span>
              ) : null}
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-950">
              {item.name}
            </h2>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
              <MapPin
                size={13}
                className="mt-0.5 shrink-0 text-ltmnu-700"
                aria-hidden="true"
              />
              <span>
                {item.address}, Kel. {item.villageName}, Kec.{" "}
                {item.districtName}
              </span>
            </p>
          </div>
          {item.capacity ? (
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              Kapasitas Jamaah:{" "}
              <span className="font-mono font-bold text-slate-800">
                {item.capacity}
              </span>
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
