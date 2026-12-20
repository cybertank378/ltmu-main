# Database Schema & Data Architecture (`DATABASE.md`)

## 1. Engine & Konfigurasi ORM
- **Database:** PostgreSQL 16 (`saas-postgres`, DB `db_ltmnu_portal`) di belakang **PgBouncer** (`saas-pgbouncer`, `POOL_MODE=transaction`) pada jaringan `saas-db-network`.
- **Strategi Koneksi:** Gunakan `DATABASE_URL` (`saas-pgbouncer:5432`) untuk query runtime aplikasi, dan `DIRECT_URL` (`saas-postgres:5432`) khusus untuk `prisma migrate deploy`.
- **ORM:** Prisma 7.10.1 dengan driver adapter `@prisma/adapter-pg` dan `pg` connection pool (`src/libs/prisma.ts`).
- **Generated Client Output:** `src/generated/prisma/` (dikonfigurasi pada `prisma/schema.prisma` dan `prisma.config.ts`).
- **Migrasi Tersedia (`prisma/migrations/`):**
  1. `20261214102752_init_ltmnu_portal` — Inisialisasi skema inti portal, direktori, crowdfunding, keuangan multi-wallet, dan premium.
  2. `20261214103828_add_cms_company_profile_models` — Penambahan model profil organisasi, hero, timeline, program, transaksi kas, dan kontak.
  3. `20261214113000_add_multipage_cms_rbac` — Penambahan model multi-page CMS, RBAC, dan revisi konten.

## 2. Daftar Lengkap 38 Model Prisma (Dikelompokkan per Domain)

| Domain | Model Prisma | Fungsi Utama |
| :--- | :--- | :--- |
| **Auth & Audit** | `User`, `AuditLog`, `PrivateDocument` | Akun admin lokal, rekam jejak perubahan + snapshot rollback, dokumen privat dengan `DocumentAccessPolicy` |
| **Multi-Tenant & Premium** | `TenantSubscription`, `FinanceLedger`, `ZiswafRecord`, `QurbanParticipant`, `MasjidAsset`, `OfficerSchedule`, `FacilityBooking` | Langganan subdomain masjid, buku besar multi-wallet, pencatatan ZISWAF, peserta & kupon QR kurban, inventaris aset, jadwal khotib/imam, booking aula |
| **Multi-Page CMS (i18n)** | `CmsPage`, `CmsSection`, `CmsMedia`, `CmsContentRevision`, `CmsLead`, `CmsSiteSetting` | Halaman dinamis `id`/`en`, section builder, media library, riwayat revisi, lead form, pengaturan CMS |
| **Company Profile & Editorial** | `HeroSlide`, `OrganizationProfile`, `BoardMember`, `OrganizationTimeline`, `PriorityProgram`, `ActivitySchedule`, `Post`, `Article`, `GalleryItem`, `ContactSubmission`, `SiteSetting` | Konten utama portal PC LTMNU Kota Tangerang, publikasi TipTap, galeri, kotak masuk |
| **Direktori Wilayah** | `District`, `Village`, `FacilityMaster`, `IndicatorMaster`, `MasjidDirectory` | Master 13 kecamatan, 104 kelurahan, fasilitas & indikator standar masjid |
| **Crowdfunding & Keuangan** | `Campaign`, `CampaignItem`, `GoodsClaim`, `Donation`, `CrowdfundingCampaign`, `FinancialTransaction` | Kampanye hybrid (uang & barang), klaim hibah, donasi, serta buku kas operasional |

## 3. Daftar 31 Enum
- **CMS & Editorial:** `ArticleStatus`, `CmsLocale`, `CmsPublishStatus`, `CmsSectionType`, `CmsStorageProvider`, `CmsLeadStatus`, `PostType`, `PostStatus`
- **Auth & Organisasi:** `UserRole`, `DocumentAccessPolicy`, `MosqueType`, `ProgramStatus`, `ScheduleFrequency`, `ContactSubmissionType`, `ContactStatus`
- **Crowdfunding & Keuangan:** `CampaignType`, `CampaignStatus`, `GoodsCondition`, `GoodsClaimStatus`, `DonationPaymentStatus`, `DonationStatus`, `TransactionType`, `WalletType`, `LedgerEntryType`
- **Ekosistem Premium:** `SubscriptionTier`, `SubscriptionStatus`, `ZiswafType`, `QurbanAnimalType`, `QurbanStatus`, `OfficerRole`, `BookingStatus`

## 4. Temuan & Perhatian Skema Database
1. **Duplikasi Entitas Lintas Fase Migrasi:**
   - Terdapat pasangan model dengan fungsi beririsan: `Campaign` vs `CrowdfundingCampaign`, `Article` vs `Post`, `FinanceLedger` vs `FinancialTransaction`, serta `CmsSiteSetting` vs `SiteSetting`.
   - **Rekomendasi:** Tetapkan peta kanonik (model mana yang menjadi *source of truth* jangka panjang) sebelum menambah fitur baru agar data tidak terpecah.
2. **Duplikasi Script Seeding:**
   - `prisma/seed/seed.ts` (dijalankan oleh `npm run prisma:seed`) hanya melakukan seed data CSV master wilayah (`districts.csv`, `villages.csv`, `facilities.csv`, `indicators.csv`).
   - `prisma/seed.ts` (di root folder `prisma/`) saat ini masih melakukan seed akun `SUPER_ADMIN` dan `BENDAHARA` serta data awal profil organisasi, namun **belum terdaftar di script `package.json`**. Sesuai kebijakan RBAC terbaru (hanya **SUPERADMIN** dan **ADMIN LTMNU**), seeder dan enum `UserRole` perlu disesuaikan agar hanya menggunakan dua peran tersebut.
   - **Rekomendasi:** Gabungkan kedua seeder ke dalam satu orkestrator atau tambahkan script eksplisit `prisma:seed:all` di `package.json`.

## 5. Strategi Backup & Retensi
- Backup produksi dikelola terpusat oleh container `saas-db-backup` (`prodrigestivill/postgres-backup-local:16` pada `docker-compose.ops.yml`) terhadap `saas-postgres` secara harian (`@daily`) dengan retensi **7 hari, 4 minggu, 6 bulan** ke `./db-backups`.
- Skrip `scripts/backup-db.sh` bersifat opsional/ad-hoc jika diperlukan dump manual atau sinkronisasi langsung ke Cloudflare R2/S3.
