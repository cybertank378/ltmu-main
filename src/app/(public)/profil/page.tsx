import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getCachedBoardMembers,
  getCachedOrgProfile,
} from "@/libs/publicCachedQueries";
import { OrgProfilePublicSection } from "@/sections/organization/pages/OrgProfilePublicSection";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Profil Lembaga & Kepengurusan",
    description:
      "Visi, Misi, Nomor SK Kepengurusan, Alamat Sekretariat, dan Struktur Pengurus LTMNU Kota Tangerang.",
    alternates: { canonical: "/profil" },
    openGraph: {
      title: "Profil Lembaga & Kepengurusan | LTMNU Kota Tangerang",
      description:
        "Visi, Misi, Nomor SK Kepengurusan, Alamat Sekretariat, dan Struktur Pengurus LTMNU Kota Tangerang.",
      url: "https://www.ltmnukotatangerang.com/profil",
    },
  };
}

export default async function ProfilLembagaPage() {
  const [profile, members] = await Promise.all([
    getCachedOrgProfile(),
    getCachedBoardMembers(),
  ]);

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
        name: "Profil Lembaga",
        item: "https://www.ltmnukotatangerang.com/profil",
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <OrgProfilePublicSection profile={profile} members={members} />
    </>
  );
}
