# Software Requirement Specification (SRS)

## 1. Functional Requirements (FR)

### FR-01: Single Sign-On (SSO) & BFF Auth Proxy (Zero Modification)
* **FR-01.1:** Portal `ltmnukotatangerang.com` menyediakan halaman `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, dan `/change-password`.
* **FR-01.2:** Seluruh request autentikasi diteruskan secara *server-to-server* oleh `src/app/api/auth/*` ke endpoint eksisting `takmirdigital.ltmnukotatangerang.com/api/*`.
* **FR-01.3:** Token dari Takmir Digital disimpan pada `HttpOnly` cookie dengan scope `Domain=.ltmnukotatangerang.com` agar sesi otomatis aktif saat pengguna membuka `takmirdigital.ltmnukotatangerang.com` maupun `[slug-masjid].ltmnukotatangerang.com`.
* **FR-01.4:** Sistem mendukung *token refresh* otomatis (`src/shared/lib/api/apiRefresh.ts`) dan *logout* lintas subdomain.

### FR-02: Sistem CMS & Direktori Publik
* **FR-02.1:** Pengelolaan berita, artikel, kegiatan, dan publikasi LTMNU Kota Tangerang dengan workflow *Draft -> Review -> Published*.
* **FR-02.2:** Direktori publik masjid/mushola berbasis 13 kecamatan dan 104 kelurahan di Kota Tangerang (didukung seeder `prisma/seed/data/`).
* **FR-02.3:** Fitur ekspor data direktori dan laporan publik ke format CSV dengan UTF-8 BOM (`src/core/utils/CsvExportAdapter.ts`).

### FR-03: Hybrid Crowdfunding (Donasi Uang & Hibah Barang Antar-Masjid)
* **FR-03.1 (Donasi Uang):** Pengguna (tamu maupun login SSO) dapat berdonasi uang pada campaign aktif melalui Payment Gateway dengan verifikasi webhook otomatis.
* **FR-03.2 (Penawaran Hibah Barang — Supply):** Pengurus Masjid A dapat memposting barang berlebih (contoh: 15 roll sajadah/karpet layak pakai) lengkap dengan foto, kondisi, jumlah, dan lokasi.
* **FR-03.3 (Pengajuan Kebutuhan — Demand):** Pengurus Mushola B dapat memposting kebutuhan barang masjid.
* **FR-03.4 (Klaim & Serah Terima):** Pengurus Mushola B mengajukan klaim sejumlah unit; Masjid A atau Admin LTMNU melakukan verifikasi & persetujuan (*Approve/Reject*). Stok berkurang secara atomik, dan status berubah menjadi `HANDED_OVER` setelah bukti foto berita acara diunggah.

### FR-04: Multi-Tenant Wildcard Subdomain & Keuangan Premium Masjid
* **FR-04.1 (Provisioning Subdomain):** Pengurus masjid yang mengaktifkan paket Premium/Pro otomatis mendapatkan subdomain `[slug-masjid].ltmnukotatangerang.com` melalui Wildcard DNS & SSL tanpa konfigurasi server manual.
* **FR-04.2 (Manajemen Multi-Kas):** Pencatatan pemasukan dan pengeluaran terpisah untuk Kas Operasional, Kas Pembangunan, Kas Yatim, dan Kas Sosial, lengkap dengan lampiran bukti nota/kuitansi.
* **FR-04.3 (Transparansi & Laporan):** Generator laporan saldo mingguan/bulanan (siap cetak PDF/Excel untuk mading Jumat) dan integrasi QRIS Dinamis.
* **FR-04.4 (Bridge Portal Utama):** Dashboard `PengurusMasjidDashboard.tsx` membaca status `is_premium` dan `subdomain_slug` dari profil SSO untuk menampilkan tombol pintasan SSO serta badge *"Masjid Terverifikasi Premium"*.

### FR-05: Ekosistem Fitur Premium Lanjutan
* **FR-05.1 (ZISWAF):** Pencatatan muzakki, kalkulator zakat, pemetaan mustahik per RT/RW, dan kuitansi digital.
* **FR-05.2 (Kurban End-to-End):** Pencatatan *shohibul qurban* (patungan sapi/kambing), status penyembelihan, dan kupon QR Code distribusi daging anti-klaim ganda.
* **FR-05.3 (Inventaris Aset Terhubung ke Hibah):** Pencatatan aset masjid dengan label QR Code serta tombol 1-klik **"Hibahkan ke Portal LTMNU"** yang langsung membuat postingan `GOODS_OFFER` di `ltmnukotatangerang.com`.
* **FR-05.4 (Operasional & Display TV):** Penjadwalan Imam/Khatib/Muadzin + pengingat WhatsApp, manajemen reservasi fasilitas masjid (aula/akad nikah) terhubung ke kas, serta halaman **Display TV Masjid** (`[slug-masjid].ltmnukotatangerang.com/tv`) yang menampilkan jadwal sholat, *countdown* iqamah, dan saldo kas *real-time*.

## 2. Non-Functional Requirements (NFR)
* **NFR-01 (Arsitektur):** Wajib menerapkan Hexagonal Architecture (`core`, `modules`, `sections`) dan Atomic Design (`atoms`, `molecules`, `organisms`, `pages`).
* **NFR-02 (Responsivitas & UI):** Modern UI yang dinamis, adaptif untuk **Desktop (>=1280px)**, **Tablet (768px–1279px)**, **Mobile (<768px)**, serta **Smart TV (16:9 Landscape)** khusus halaman Display TV, bebas dari estetika generik (*Anti-Slop UI*).
* **NFR-03 (React & Hydration):** Zero React Hydration Mismatch. Dilarang menggunakan API React yang sudah *deprecated*.
* **NFR-04 (Testing):** Minimum 80% *unit test coverage* pada `domain` dan `application` layer menggunakan Vitest dengan pola **Arrange-Act-Assert (AAA)** (`*.spec.ts`).
* **NFR-05 (Keamanan):** Kepatuhan penuh terhadap kontrol **ISO/IEC 27001:2022** dan **OWASP Top 10 / ASVS Level 2**.
