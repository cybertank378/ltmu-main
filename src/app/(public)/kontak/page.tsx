import type { Metadata } from "next";
import { buildPublicMetadata } from "@/core/seo/metadata";
import { getCachedOrgProfile } from "@/libs/publicCachedQueries";
import { ContactPublicSection } from "@/sections/contact/pages/ContactPublicSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Kontak & Pendaftaran Takmir",
  description:
    "Hubungi Sekretariat LTMNU Kota Tangerang atau daftarkan takmir masjid Anda melalui formulir resmi.",
  path: "/kontak",
});

export default async function KontakPage() {
  const profile = await getCachedOrgProfile();
  return <ContactPublicSection profile={profile} />;
}
