# ISSUE-007: Ekosistem Fitur Premium Lanjutan (ZISWAF, Kurban QR, Aset-to-Hibah & Display TV)

**Prioritas:** Medium | **Label:** `premium`, `ziswaf`, `qurban`, `inventory`, `digital-signage`

## Deskripsi
Menambahkan rangkaian fitur operasional bernilai tambah tinggi pada subdomain masjid Premium & Pro untuk memperkuat retensi langganan dan menghubungkan inventaris masjid langsung ke Bursa Hibah Barang di `ltmnukotatangerang.com`.

## Checklist Teknis
- [x] **Modul ZISWAF:** Pencatatan muzakki (Zakat Fitrah/Mal, Infak, Wakaf), kalkulator zakat, pemetaan mustahik per RT/RW, dan kuitansi digital.
- [x] **Modul Kurban End-to-End:** Manajemen *shohibul qurban* (patungan 7 orang/sapi & kambing), pelacakan status penyembelihan, serta generator & scanner **Kupon QR Code** anti-klaim ganda.
- [x] **Inventaris Aset Terhubung ke Bursa Hibah:** Pencatatan aset masjid (karpet, sound system, AC) dengan label QR Code + aksi **1-Klik "Hibahkan ke Portal LTMNU"** yang membuat entri `GOODS_OFFER` di `db_ltmnu_portal`.
- [x] **Jadwal Petugas & Pengingat WA:** Penjadwalan Imam, Khatib, Muadzin, dan Kajian dengan *background job* pengingat otomatis H-2 dan H-1 via WhatsApp API.
- [x] **Reservasi Fasilitas Masjid:** Booking aula/ruang rapat/akad nikah yang biaya infaq kebersihannya otomatis tercatat ke `FinanceLedger`.
- [x] **Mode Display TV Masjid (`[slug].ltmnukotatangerang.com/tv`):** Tampilan khusus layar Smart TV (16:9 Landscape) untuk jadwal sholat otomatis, *countdown* iqamah, *running text* saldo kas *real-time*, dan poster kajian.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `RedeemQurbanCouponUseCase.spec.ts` lulus (AAA): kupon QR yang sudah dipindai tidak dapat diklaim ulang (anti-duplikasi atomik).
- [x] `PublishAssetToHibahUseCase.spec.ts` lulus (AAA): aset yang ditandai hibah otomatis tersinkron ke katalog `ltmnukotatangerang.com` dengan referensi `sourceAssetId`.
- [x] Halaman `/tv` tampil tajam di resolusi 1920x1080 tanpa *hydration error* dan memperbarui saldo kas secara berkala.
