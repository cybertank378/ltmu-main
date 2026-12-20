import type { Metadata } from "next";
import {
  getCachedBoardMembers,
  getCachedOrgProfile,
} from "@/libs/publicCachedQueries";
import { OrgProfilePublicSection } from "@/sections/organization/pages/OrgProfilePublicSection";

export const metadata: Metadata = {
  title: "Profil Lembaga & Kepengurusan | LTMNU Kota Tangerang",
  description:
    "Visi, Misi, Nomor SK Kepengurusan, Alamat Sekretariat, dan Struktur Pengurus PC LTMNU Kota Tangerang.",
};

export default async function ProfilLembagaPage() {
  const [profile, members] = await Promise.all([
    getCachedOrgProfile(),
    getCachedBoardMembers(),
  ]);

  return <OrgProfilePublicSection profile={profile} members={members} />;
}
