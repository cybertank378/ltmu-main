import { MasjidTvSection } from "@/sections/tv/pages/MasjidTvSection";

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
