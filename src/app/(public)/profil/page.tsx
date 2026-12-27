import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildPublicMetadata,
} from "@/core/seo/metadata";
import {
  getCachedBoardMembers,
  getCachedOrgProfile,
} from "@/libs/publicCachedQueries";
import { OrgProfilePublicSection } from "@/sections/organization/pages/OrgProfilePublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Profil Lembaga & Kepengurusan",
  description:
    "Visi, Misi, Nomor SK Kepengurusan, Alamat Sekretariat, dan Struktur Pengurus LTMNU Kota Tangerang.",
  path: "/profil",
});

export default async function ProfilLembagaPage() {
  const [profile, members] = await Promise.all([
    getCachedOrgProfile(),
    getCachedBoardMembers(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Beranda", path: "/" },
    { name: "Profil Lembaga", path: "/profil" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <OrgProfilePublicSection profile={profile} members={members} />
    </>
  );
}
