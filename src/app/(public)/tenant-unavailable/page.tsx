import type { Metadata } from "next";
import { buildPublicMetadata } from "@/core/seo/metadata";
import { TenantUnavailableSection } from "@/sections/landing/pages/TenantUnavailableSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Halaman Tenant Tidak Tersedia",
  description:
    "Subdomain masjid atau tenant yang Anda akses saat ini belum aktif atau tidak ditemukan.",
  path: "/tenant-unavailable",
  noIndex: true,
});

export default function TenantUnavailablePage() {
  return <TenantUnavailableSection />;
}
