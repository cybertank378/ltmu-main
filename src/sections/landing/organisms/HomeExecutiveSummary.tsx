"use client";

import {
  ArrowRight,
  Building2,
  FileText,
  HandHeart,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ExecutiveSummaryMetrics } from "@/libs/publicCachedQueries";
import { Button } from "@/shared-ui/components/Button";

interface HomeExecutiveSummaryProps {
  readonly summary: ExecutiveSummaryMetrics;
  readonly orgName: string;
  readonly skNumber: string;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function HomeExecutiveSummary({
  summary,
  orgName,
  skNumber,
}: HomeExecutiveSummaryProps) {
  const router = useRouter();

  const cards = [
    {
      title: "Profil Lembaga",
      metric: orgName,
      caption: skNumber || "Struktur Pengurus 13 Kecamatan",
      href: "/profil",
      cta: "Lihat Profil",
      icon: Building2,
    },
    {
      title: "Crowdfunding Masjid",
      metric: `${summary.activeCampaigns} Kampanye Aktif`,
      caption: `Terkumpul ${formatRupiah(summary.totalCollectedCampaigns)}`,
      href: "/program/crowdfunding",
      cta: "Salurkan Infaq",
      icon: HandHeart,
    },
    {
      title: "Transparansi Kas",
      metric: formatRupiah(summary.totalFinanceBalance),
      caption: "Saldo kas terverifikasi beserta bukti struk",
      href: "/program/keuangan",
      cta: "Lihat Buku Kas",
      icon: Wallet,
    },
    {
      title: "Publikasi & Khutbah",
      metric: `${summary.publishedPosts} Artikel Tayang`,
      caption: "Berita dakwah, khutbah Jumat & galeri kegiatan",
      href: "/publikasi",
      cta: "Baca Publikasi",
      icon: FileText,
    },
  ] as const;

  return (
    <section aria-labelledby="executive-summary-heading" className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
          Ringkasan Eksekutif
        </p>
        <h2
          id="executive-summary-heading"
          className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
        >
          Akses Cepat Layanan &amp; Transparansi LTMNU
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.href}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-700/40 hover:shadow-md"
              onClick={() => router.push(card.href)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  router.push(card.href);
                }
              }}
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {card.title}
                </p>
                <p className="text-lg font-bold text-slate-950">
                  {card.metric}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  {card.caption}
                </p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  rightIcon={ArrowRight}
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(card.href);
                  }}
                  className="px-0 text-xs font-semibold text-emerald-800 hover:bg-transparent"
                >
                  {card.cta}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
