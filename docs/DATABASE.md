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
  4. `20261220215000_add_activity_schedule_cover_image` — Penambahan kolom `coverImageUrl` dan `coverImageAlt` pada `ActivitySchedule`.
  5. `20261221002200_add_org_strategic_goals` — Penambahan kolom `strategicGoalsJson` (`JSONB`) pada `OrganizationProfile`.
  6. `20261221004000_add_takmir_digital_section` — Penambahan tabel `TakmirDigitalSection` untuk konten CMS bagian Takmir Digital di halaman utama.

## 2. Daftar Lengkap 39 Model Prisma (Dikelompokkan per Domain)

| Domain | Model Prisma | Fungsi Utama |
| :--- | :--- | :--- |
| **Auth & Audit** | `User`, `AuditLog`, `PrivateDocument` | Akun admin lokal, rekam jejak perubahan + snapshot rollback, dokumen privat dengan `DocumentAccessPolicy` |
| **Multi-Tenant & Premium** | `TenantSubscription`, `FinanceLedger`, `ZiswafRecord`, `QurbanParticipant`, `MasjidAsset`, `OfficerSchedule`, `FacilityBooking` | Langganan subdomain masjid, buku besar multi-wallet, pencatatan ZISWAF, peserta & kupon QR kurban, inventaris aset, jadwal khotib/imam, booking aula |
| **Multi-Page CMS (i18n)** | `CmsPage`, `CmsSection`, `CmsMedia`, `CmsContentRevision`, `CmsLead`, `CmsSiteSetting` | Halaman dinamis `id`/`en`, section builder, media library, riwayat revisi, lead form, pengaturan CMS |
| **Company Profile & Editorial** | `HeroSlide`, `OrganizationProfile`, `BoardMember`, `OrganizationTimeline`, `PriorityProgram`, `ActivitySchedule`, `TakmirDigitalSection`, `Post`, `Article`, `GalleryItem`, `ContactSubmission`, `SiteSetting` | Konten utama portal LTMNU Kota Tangerang, bagian Takmir Digital, publikasi TipTap, galeri, kotak masuk |
| **Direktori Wilayah** | `District`, `Village`, `FacilityMaster`, `IndicatorMaster`, `MasjidDirectory` | Master 13 kecamatan, 104 kelurahan, fasilitas & indikator standar masjid |
| **Crowdfunding & Keuangan** | `Campaign`, `CampaignItem`, `GoodsClaim`, `Donation`, `CrowdfundingCampaign`, `FinancialTransaction` | Kampanye hybrid (uang & barang), klaim hibah, donasi, serta buku kas operasional |

### Relasi Utama Lintas Entitas
- `Donation`: memiliki dua FK kampanye opsional (`campaignId → Campaign` dan `crowdfundingCampaignId → CrowdfundingCampaign`), FK opsional `financialTransactionId → FinancialTransaction` (`@unique`), serta `verifiedById → User`.
- `ActivitySchedule.programId → PriorityProgram` (`onDelete: SetNull`).
- `BoardMember.profileId → OrganizationProfile` (`onDelete: Cascade`).
- `CampaignItem.campaignId → Campaign` dan `GoodsClaim.campaignItemId → CampaignItem` (`onDelete: Cascade`).
- `CmsSection.pageId → CmsPage` (`onDelete: Cascade`).
- `MasjidDirectory` terhubung ke `District` dan `Village`.

## 3. Daftar 31 Enum
- **CMS & Editorial:** `ArticleStatus`, `CmsLocale`, `CmsPublishStatus`, `CmsSectionType`, `CmsStorageProvider`, `CmsLeadStatus`, `PostType`, `PostStatus`
- **Auth & Organisasi:** `UserRole` (`SUPER_ADMIN`, `ADMIN_LTMNU`), `DocumentAccessPolicy`, `MosqueType`, `ProgramStatus`, `ScheduleFrequency`, `ContactSubmissionType`, `ContactStatus`
- **Crowdfunding & Keuangan:** `CampaignType`, `CampaignStatus`, `GoodsCondition`, `GoodsClaimStatus`, `DonationPaymentStatus`, `DonationStatus`, `TransactionType`, `WalletType` (`OPERASIONAL`, `PEMBANGUNAN`, `YATIM`, `SOSIAL`), `LedgerEntryType` (`IN`, `OUT`)
- **Ekosistem Premium:** `SubscriptionTier`, `SubscriptionStatus`, `ZiswafType`, `QurbanAnimalType`, `QurbanStatus`, `OfficerRole`, `BookingStatus`

## 4. Status Konsolidasi Skema & Seeding
1. **Duplikasi Entitas Lintas Fase Migrasi (Sedang Dalam Transisi Aman):**
   - Pasangan model beririsan: `Campaign` vs `CrowdfundingCampaign`, `Article` vs `Post`, `FinanceLedger` vs `FinancialTransaction`, serta `CmsSiteSetting` vs `SiteSetting`.
   - Jembatan migrasi data idempoten sudah tersedia (default `--dry-run`, jalankan dengan `--apply`):
     - `scripts/migrate-cashbook-to-finance.ts` — backfill `FinancialTransaction` → `FinanceLedger` (`masjidId: "ltmnu-pusat"`, `walletType: OPERASIONAL`, idempotency key `legacy-cashbook:<id>` pada `qrisPaymentRef`), disertai *dual-write* atomik pada `cashbook` dan `donation`.
     - `scripts/migrate-donation-to-crowdfunding.ts` — backfill `CrowdfundingCampaign` → `Campaign` (`type: MONEY`) dan sinkronisasi `Donation.campaignId` serta `paymentStatus`.
     - `scripts/migrate-article-to-post.ts` — backfill `Article` → `Post` menggunakan `convertHtmlToTiptapJson`.
2. **Konsolidasi Script Seeding & RBAC (Selesai):**
   - Duplikasi `prisma/seed/seed.ts` telah dihapus; seluruh seeding terpusat pada `prisma/seed.ts` (`npm run prisma:seed`).
   - Enum `UserRole` sudah bersih hanya menggunakan 2 peran resmi: **`SUPER_ADMIN`** dan **`ADMIN_LTMNU`** (tanpa `BENDAHARA`).
   - Direktori `prisma/seed/` saat ini khusus menyimpan utilitas backup/restore JSON (`backup-db.ts` dan `restore-db.ts`).

## 5. Strategi Backup & Retensi
- Backup produksi dikelola terpusat oleh container `saas-db-backup` (`prodrigestivill/postgres-backup-local:16` pada `docker-compose.ops.yml`) terhadap `saas-postgres` secara harian (`@daily`) dengan retensi **7 hari, 4 minggu, 6 bulan** ke `./db-backups`.
- Backup/restore portabel berbasis JSON Prisma tersedia di `prisma/seed/backup-db.ts` (`npm run db:backup`) dan `prisma/seed/restore-db.ts` (mendukung normalisasi peran legacy).
- Utilitas dump/restore Docker (`.sql.gz` dengan checksum SHA-256) tersedia di `scripts/db-backup.ts` dan `scripts/db-restore.ts`.
- Skrip `scripts/backup-db.sh` bersifat opsional/ad-hoc jika diperlukan dump manual atau sinkronisasi langsung ke Cloudflare R2/S3.
