import { ContactDetailField } from "@/sections/contact/atoms/ContactDetailField";

interface ContactHeroViewProps {
  readonly total: number;
  readonly unreadCount: number;
  readonly repliedCount: number;
}

export function ContactHeroView({
  total,
  unreadCount,
  repliedCount,
}: ContactHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs text-slate-500">Total Pesan</p>
        <p className="mt-1 font-mono text-2xl font-bold text-slate-950">
          {total}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">Belum Dibaca</p>
          <ContactDetailField status="NEW" />
        </div>
        <p className="mt-1 font-mono text-2xl font-bold text-amber-700">
          {unreadCount}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">Sudah Dibalas</p>
          <ContactDetailField status="REPLIED" />
        </div>
        <p className="mt-1 font-mono text-2xl font-bold text-emerald-700">
          {repliedCount}
        </p>
      </div>
    </div>
  );
}
