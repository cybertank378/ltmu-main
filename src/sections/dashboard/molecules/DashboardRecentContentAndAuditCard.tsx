"use client";

import { FileText, History, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardSectionHeader } from "@/sections/dashboard/atoms/DashboardSectionHeader";
import type {
  DashboardAuditItem,
  DashboardPostItem,
} from "@/sections/dashboard/types/CmsOverviewTypes";
import { Button } from "@/shared-ui/components/Button";

interface DashboardRecentContentAndAuditCardProps {
  readonly posts: readonly DashboardPostItem[];
  readonly auditLogs: readonly DashboardAuditItem[];
  readonly canViewAudit: boolean;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DashboardRecentContentAndAuditCard({
  posts,
  auditLogs,
  canViewAudit,
}: DashboardRecentContentAndAuditCardProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Publikasi Terbaru */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <DashboardSectionHeader
          title="Publikasi Berita & Khutbah Terbaru"
          subtitle="Status tayang artikel berita kegiatan dan naskah khutbah Jumat."
          icon={FileText}
          actionLabel="Kelola Publikasi"
          actionHref="/dashboard/publikasi"
        />

        {posts.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada artikel atau khutbah
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Mulai terbitkan berita kegiatan masjid atau naskah khutbah Jumat
              dengan editor Tiptap aman dan SEO Snippet Preview.
            </p>
            <Button
              type="button"
              size="sm"
              leftIcon={Plus}
              onClick={() => router.push("/dashboard/publikasi")}
              className="mt-4"
            >
              Buat Publikasi Baru
            </Button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {posts.map((post) => (
              <li
                key={post.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {post.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {post.type === "KHUTBAH"
                      ? "Khutbah Jumat"
                      : "Berita & Artikel"}{" "}
                    · Diperbarui {formatDateTime(post.updatedAtIso)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    post.status === "PUBLISHED"
                      ? "bg-ltmnu-100 text-ltmnu-900"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {post.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Riwayat Audit Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <DashboardSectionHeader
          title="Aktivitas & Audit Log CMS"
          subtitle="Jejak perubahan konten, verifikasi donasi, dan rollback untuk akuntabilitas."
          icon={History}
          actionLabel={canViewAudit ? "Lihat Semua Log" : undefined}
          actionHref={canViewAudit ? "/dashboard/audit-log" : undefined}
        />

        {auditLogs.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada aktivitas perubahan tercatat
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Setiap aksi tambah, ubah, verifikasi, atau hapus di CMS akan
              terekam otomatis beserta snapshot JSON untuk rollback.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {auditLogs.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                      log.action === "DELETE" || log.action === "REJECT"
                        ? "bg-rose-100 text-rose-800"
                        : log.action === "VERIFY"
                          ? "bg-ltmnu-100 text-ltmnu-900"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {log.action}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {log.entityType}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Oleh role {log.actorRole}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                  {formatDateTime(log.createdAtIso)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
