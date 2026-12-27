import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
} from "@/core/seo/metadata";
import { DirectorySection } from "@/sections/directory/pages/DirectorySection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Direktori Masjid & Mushola",
  description:
    "Pencarian direktori masjid dan mushola terverifikasi LTMNU di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
  path: "/direktori",
});

export default function DirektoriPublikPage() {
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Direktori Masjid", path: "/direktori" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <DirectorySection />
    </>
  );
}
