# Product Requirements Document (PRD)
## Portal LTMNU Kota Tangerang (`ltmnukotatangerang.com`)

## 1. Latar Belakang & Visi Produk
LTMNU Kota Tangerang membutuhkan portal digital terpusat yang menggabungkan fungsi **profil organisasi**, **CMS publikasi & direktori masjid**, **crowdfunding hibrida (uang & hibah barang)**, **transparansi keuangan**, serta **ekosistem multi-tenant berbasis wildcard subdomain (`[slug-masjid].ltmnukotatangerang.com`)** bagi takmir masjid dan mushola di 13 kecamatan dan 104 kelurahan Kota Tangerang.

## 2. Target Pengguna & Peran (RBAC)
Sistem otorisasi dashboard (RBAC) disederhanakan menjadi **dua peran utama saja**:

| Peran | Deskripsi | Ruang Lingkup Akses |
| :--- | :--- | :--- |
| **SUPERADMIN** | Pengurus inti / administrator sistem tertinggi LTMNU | Akses penuh lintas seluruh modul, manajemen akun & hak akses, pengaturan situs, transparansi keuangan, audit log & rollback |
| **ADMIN LTMNU** | Administrator operasional, konten & program LTMNU | Manajemen CMS (hero, profil, timeline, publikasi, galeri), direktori masjid, program & jadwal kegiatan, kotak masuk, verifikasi donasi & moderasi klaim hibah, serta pencatatan kas |

## 3. Kebutuhan Fungsional Utama

### FR-01: Autentikasi & Single Sign-On (SSO BFF Proxy)
- Proxy server-to-server melalui `/api/auth/*` ke `takmirdigital.ltmnukotatangerang.com/api/*` tanpa mengubah kode API Takmir Digital.
- Penyimpanan token pada cookie `HttpOnly; Secure; SameSite=Lax` dengan `Domain=.ltmnukotatangerang.com`.
- Dukungan login lokal admin (Argon2id + JWT `jose`) yang tersinkronisasi dengan sesi SSO melalui `src/security/adminSession.ts`.
- Halaman UI yang disediakan: `/login` (SSO). Seluruh siklus akun lainnya (`/register`, `/verify-email`, `/forgot-password`, `/reset-password`, dan `/change-password`) dipusatkan di **Takmir Digital** (`takmirdigital.ltmnukotatangerang.com`).

### FR-02: CMS & Profil Organisasi
- Manajemen Hero Slider, Profil Organisasi (Visi, Misi, Sejarah), Struktur Pengurus (dengan diagram Mermaid), Timeline Organisasi, dan Pengaturan Situs.
- Dukungan multi-bahasa (`id` / `en`) via `CmsPage` & `CmsSection` serta rute `/[locale]`.
- Editor publikasi berbasis TipTap Rich Text dengan dukungan Next.js Draft Mode (`/api/draft/enable`, `/api/draft/disable`) dan media library terintegrasi (konversi otomatis ke WebP).

### FR-03: Direktori Masjid & Ekspor Data
- Direktori terstruktur berdasarkan master 13 Kecamatan (`District`) dan 104 Kelurahan (`Village`), lengkap dengan fasilitas (`FacilityMaster`) dan indikator (`IndicatorMaster`).
- Ekspor data publik ke format CSV dengan UTF-8 BOM (`/api/public/export`) agar kompatibel dengan Microsoft Excel.

### FR-04: Hybrid Crowdfunding (Uang & Bursa Hibah Barang)
- **Donasi Uang:** Pembuatan kampanye, submit donasi publik, verifikasi/penolakan oleh SUPERADMIN atau ADMIN LTMNU, dan pemrosesan webhook pembayaran terverifikasi HMAC.
- **Bursa Hibah Barang:** Pengajuan klaim barang antar-masjid (`/api/crowdfunding/claims`), persetujuan admin (`/approve`), dan konfirmasi serah terima (`/handover`).

### FR-05: Transparansi Keuangan & Buku Kas
- Pencatatan pemasukan/pengeluaran, pemisahan multi-dompet (`WalletType`: INFAQ, ZAKAT, WAKAF, PEMBANGUNAN, OPERASIONAL), integrasi webhook QRIS, dan pembuatan laporan mingguan.
- Tampilan transparansi publik di `/program/keuangan`.

### FR-06: Ekosistem Multi-Tenant Subdomain Premium
- Resolusi subdomain otomatis (`[slug-masjid].ltmnukotatangerang.com`) dengan validasi status langganan (`TenantSubscription`).
- Fitur operasional premium: ZISWAF (`ZiswafRecord` + kalkulator zakat), Kurban QR (`QurbanParticipant` + redeem kupon), Inventaris Aset (`MasjidAsset` + publish langsung ke Bursa Hibah), Jadwal Petugas (`OfficerSchedule`), Booking Fasilitas (`FacilityBooking`), dan Layar TV Informasi Masjid (`/tv`).

### FR-07: Kotak Masuk, Audit Log & Rollback
- Formulir kontak publik (`/kontak`) dengan notifikasi SMTP dan pengelolaan status di `/dashboard/kotak-masuk`.
- Pencatatan audit log untuk setiap mutasi penting dan kemampuan rollback entitas di `/dashboard/audit-log`.

## 4. Kebutuhan Non-Fungsional (NFR)
- **Keamanan:** Kepatuhan terhadap kontrol ISO/IEC 27001:2022 Annex A & OWASP Top 10 (CSP Nonce, HSTS, RBAC/ABAC, Rate Limiting, validasi Zod di seluruh boundary, private file access guard).
- **Performa:** Next.js 16 `cacheComponents`, caching query publik dengan tag revalidasi (`src/core/constants/cache-tags.ts`), optimasi gambar WebP via Sharp, serta output standalone ringan untuk container Docker di belakang Traefik.
- **Ketersediaan & Backup:** Healthcheck endpoint (`/api/health`), skrip backup PostgreSQL terkompresi (`scripts/backup-db.sh`) dengan retensi 14 hari dan sinkronisasi opsional ke Cloudflare R2/S3.
