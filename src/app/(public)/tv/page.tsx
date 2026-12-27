import type { Metadata } from "next";
import { buildPublicMetadata } from "@/core/seo/metadata";
import { MasjidTvSection } from "@/sections/tv/pages/MasjidTvSection";

export const metadata: Metadata = buildPublicMetadata({
  title: "Display TV Informasi Masjid",
  description:
    "Layar informasi digital masjid LTMNU Kota Tangerang: saldo kas, jadwal, dan pengumuman jamaah secara real-time.",
  path: "/tv",
});

export default function MasjidTvPage() {
  return (
    <MasjidTvSection
      initialData={{
        masjidName: "Masjid Jami LTMNU Kota Tangerang",
        operasionalBalance: 0,
        pembangunanBalance: 0,
        yatimBalance: 0,
        sosialBalance: 0,
        runningText:
          "Luruskan dan rapatkan shaf sholat berjamaah • Mohon nonaktifkan nada dering ponsel saat berada di ruang utama masjid.",
      }}
    />
  );
}
