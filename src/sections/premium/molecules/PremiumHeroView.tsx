import { PremiumDetailField } from "@/sections/premium/atoms/PremiumDetailField";

export function PremiumHeroView() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <PremiumDetailField
        label="Inventaris Hibah"
        value="Publikasikan aset layak pakai ke Bursa Hibah"
      />
      <PremiumDetailField
        label="Booking Fasilitas"
        value="Penjadwalan ruang & deteksi bentrok"
      />
      <PremiumDetailField
        label="Kurban QR"
        value="Penukaran kupon idempoten anti-ganda"
      />
      <PremiumDetailField
        label="Kalkulator ZISWAF"
        value="Hitung Zakat Fitrah & Zakat Maal 2,5%"
      />
    </div>
  );
}
