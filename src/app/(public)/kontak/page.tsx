import type { Metadata } from "next";
import { getCachedOrgProfile } from "@/libs/publicCachedQueries";
import { ContactPublicSection } from "@/sections/contact/pages/ContactPublicSection";

export const metadata: Metadata = {
  title: "Kontak & Pendaftaran Takmir | LTMNU Kota Tangerang",
  description:
    "Hubungi Sekretariat PC LTMNU Kota Tangerang atau daftarkan takmir masjid Anda melalui formulir resmi.",
};

export default async function KontakPage() {
  const profile = await getCachedOrgProfile();
  return <ContactPublicSection profile={profile} />;
}
