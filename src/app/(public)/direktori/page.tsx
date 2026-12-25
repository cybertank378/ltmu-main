import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { DirectorySection } from "@/sections/directory/pages/DirectorySection";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Direktori Masjid & Mushola",
    description:
      "Pencarian direktori masjid dan mushola terverifikasi LTMNU di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
    alternates: { canonical: "/direktori" },
    openGraph: {
      title: "Direktori Masjid & Mushola | LTMNU Kota Tangerang",
      description:
        "Pencarian direktori masjid dan mushola terverifikasi LTMNU di 13 kecamatan dan 104 kelurahan Kota Tangerang.",
      url: "https://www.ltmnukotatangerang.com/direktori",
    },
  };
}

export default function DirektoriPublikPage() {
  const breadcrumbSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://www.ltmnukotatangerang.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Direktori Masjid",
        item: "https://www.ltmnukotatangerang.com/direktori",
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <DirectorySection />
    </>
  );
}
