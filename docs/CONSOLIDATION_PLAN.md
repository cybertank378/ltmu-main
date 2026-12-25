# Rencana Konsolidasi Modul Domain (`CONSOLIDATION_PLAN.md`)

Dokumen ini merangkum status aktual dan langkah *deprecation* bertahap untuk 3 area modul domain di `src/modules/` dengan tetap mematuhi **Hexagonal Architecture (ADR-001)** (`domain/` bebas `next/*` dan Prisma), **zero `any`**, dan **tanpa barrel export (`index.ts`)**.

---

## Ringkasan Status Eksekusi

| Area | Modul | Target *Single Source of Truth* | Status Saat Ini |
| :--- | :--- | :--- | :--- |
| **1. Keuangan** | `cashbook` vs `finance` | **`src/modules/finance/`** (`FinanceLedger`) | ✅ Bridge mapper, *dual-write* atomik, & skrip backfill tersedia (`cashbook` menunggu cutover & pelepasan FK `Donation`) |
| **2. Konten & Publikasi** | `cms`, `content`, `editorial`, `publications` | **`cms`** (halaman/setting/hero/org), **`editorial`** (`Post`/`GalleryItem`), **`directory`** (Direktori Masjid) | ✅ `content` → `cms` selesai & dihapus<br>✅ `directory` diekstrak dari `publications`<br>✅ Bridge mapper & backfill `Article` → `Post` tersedia |
| **3. Crowdfunding** | `crowdfunding` vs `donation` | **`src/modules/crowdfunding/`** (`Campaign` + `Donation` + Bursa Hibah) | ✅ Bridge mapper, sinkronisasi atomik `FinanceLedger` & `paymentStatus`, & skrip backfill tersedia |

---

## 1. Keuangan: `cashbook` vs `finance`

### Pemanggil Aktif
- **`cashbook` (`FinancialTransaction`, Server Actions):**
  - DI & Cache: `src/core/di/container.ts`, `src/libs/publicCachedQueries.ts`
  - Server Actions: `src/modules/cashbook/presentation/actions/CashbookActions.ts`
  - UI & Route: `src/app/(protected)/dashboard/keuangan/page.tsx`, `src/app/(public)/program/keuangan/page.tsx`, `src/sections/cashbook/pages/CashbookSection.tsx`, `CashbookPublicSection.tsx`, `FinanceManager.tsx`, `FinanceLedgerTable.tsx`
- **`finance` (`FinanceLedger`, REST API & Webhook QRIS):**
  - REST API: `src/app/api/finance/_factory.ts` (`balances`, `reports/weekly`, `transactions`, `webhooks/qris`)
  - Lintas Modul: `src/app/api/premium/_factory.ts`, `src/modules/operations/application/services/PremiumEcosystemService.ts`
  - UI: `src/sections/cashbook/organisms/MultiWalletFinancePanel.tsx`

### Risiko Data Produksi & Skema Prisma
- **FK Aktif:** `Donation.financialTransactionId` (`@unique`) merujuk ke `FinancialTransaction`. Penghapusan tabel sebelum relasi dilepas akan memutus verifikasi donasi di `donation`.
- **Perbedaan Model:** `FinancialTransaction` global (pusat) memiliki `receiptUrl`, `receiptAlt`, `referenceNo`, dan FK `recordedById → User`; `FinanceLedger` multi-wallet (`OPERASIONAL`, `PEMBANGUNAN`, `YATIM`, `SOSIAL`) & multi-tenant (`masjidId`) memakai `proofDocId` dan `qrisPaymentRef` (`@unique`).

### Deprecation Path (Sisa Langkah)
1. Jalankan backfill idempoten `npx tsx scripts/migrate-cashbook-to-finance.ts --apply` (default `--dry-run`, menggunakan `CENTRAL_MASJID_ID = "ltmnu-pusat"` & key `legacy-cashbook:<id>` pada `FinanceLedger.qrisPaymentRef`).
2. Pastikan *dual-write* atomik pada `src/modules/cashbook/infrastructure/repo/PrismaFinanceRepository.ts` berjalan stabil tanpa selisih saldo.
3. Arahkan pembaca di `publicCachedQueries.ts` dan `CashbookPublicSection.tsx` ke `FinanceLedger`.
4. Setelah **Area 3** melepas FK `Donation.financialTransactionId` dan backup terverifikasi, hapus `src/modules/cashbook/` dan *drop* tabel `FinancialTransaction`.

---

## 2. Konten & Publikasi: `cms`, `content`, `editorial`, `publications`

### Status & Pemanggil Aktif
- **`content` → `cms`:** **Selesai.** 24 file dipindahkan ke `src/modules/cms/`, folder `src/modules/content/` dihapus, dan `ContentQueryBuilder.ts` bersih dari impor Prisma. Sisa peningkatan kecil: tambahkan pencatatan `CmsContentRevision` di `src/modules/cms/infrastructure/repo/ContentRepository.ts`.
- **Direktori Masjid (`publications` → `directory`):** **Selesai.** 5 file (`PublicDirectoryQueryBuilder`, `PublicPortalService`, `PublicPortalRepository`, `TakmirPublicPortalAdapter`, `PublicPortalController`) dipindahkan ke `src/modules/directory/`.
- **`editorial` (`Post`, `GalleryItem`, Draft Mode):**
  - DI & Cache: `src/core/di/container.ts`, `src/libs/publicCachedQueries.ts`
  - REST API: `src/app/api/draft/*`
  - UI & Route: `src/app/(protected)/dashboard/publikasi/page.tsx`, `src/app/(public)/publikasi/page.tsx`, `src/sections/editorial/*`
- **`publications` (`Article`, tersisa untuk transisi):**
  - REST API: `src/app/api/publications/*` (`route`, `[id]`, `[id]/restore`)
  - UI: `src/sections/publications/*`, `src/sections/editorial/molecules/PublicationRestorePanel.tsx`, `LatestNewsSection.tsx`, dashboard cards.

### Risiko Data Produksi & Skema Prisma
- **Format Konten:** `Post` menyimpan `contentJson` (Tiptap JSON) + `type: NEWS | KHUTBAH` + FK `authorId → User`; `Article` menyimpan `content` (string/HTML) + `status: DRAFT | REVIEW | PUBLISHED` + soft-delete `deletedAt`.
- **FK Penulis:** `Post.authorId` memiliki FK ketat ke `User.id`, sehingga migrasi memerlukan fallback admin aktif bila `Article.authorUserId` tidak ada di tabel `User` (sudah ditangani di skrip backfill).

### Deprecation Path (Sisa Langkah)
1. Tambahkan kolom aditif `deletedAt DateTime?` dan `category String?` pada `Post` bila diperlukan kompatibilitas penuh Trash/Restore.
2. Jalankan backfill idempoten `npx tsx scripts/migrate-article-to-post.ts --apply` (memanfaatkan `convertHtmlToTiptapJson` dan `ArticleBridgeMapper`).
3. Arahkan `/api/publications/*` dan `LatestNewsSection.tsx` ke `editorial` (`Post`), lalu hapus `src/modules/publications/` dan arsipkan tabel `Article`.

---

## 3. Crowdfunding: `crowdfunding` vs `donation`

### Pemanggil Aktif
- **`crowdfunding` (`Campaign`, `CampaignItem`, `GoodsClaim`, `Donation`, `PrivateDocument`, REST API + Webhook):**
  - REST API: `src/app/api/crowdfunding/_factory.ts` (`campaigns`, `claims`, `approve`, `handover`, `webhooks/payment`)
  - Lintas Modul: `src/modules/inventory/application/usecases/PublishAssetToHibahUseCase.ts` (`GoodsCondition`)
  - UI: `src/sections/crowdfunding/*` (`GoodsHibahClaimsPanel.tsx` di-*embed* di `DonationSection.tsx`)
- **`donation` (`CrowdfundingCampaign`, `Donation`, Server Actions):**
  - DI & Cache: `src/core/di/container.ts`, `src/libs/publicCachedQueries.ts`
  - Server Actions: `src/modules/donation/presentation/actions/DonationActions.ts`
  - UI & Route: `src/app/(protected)/dashboard/crowdfunding/page.tsx`, `src/app/(public)/program/crowdfunding/page.tsx`, `src/sections/donation/*`

### Risiko Data Produksi & Skema Prisma
- **Skema `Donation` Terbelah Dua:** satu tabel memiliki dua pasangan FK dan status (`campaignId` vs `crowdfundingCampaignId`, `paymentStatus` vs `status`, `paymentRef`/`paidAt` vs `verifiedById`/`verifiedAt`/`financialTransactionId`). Kesalahan migrasi berisiko *double-counting* atau *orphan record*.
- **Coupling Keuangan:** `donation/infrastructure/repo/PrismaCrowdfundingRepository.ts` menulis langsung ke `tx.financialTransaction` saat verifikasi donasi (kini sudah disinkronkan atomik ke `tx.financeLedger`).

### Deprecation Path (Sisa Langkah)
1. Jalankan backfill idempoten `npx tsx scripts/migrate-donation-to-crowdfunding.ts --apply` (memetakan `CrowdfundingCampaign` → `Campaign` bertipe `MONEY`, mengisi `Donation.campaignId`, dan menyinkronkan `paymentStatus`).
2. Arahkan `DonationActions.ts` dan `publicCachedQueries.ts` ke `src/modules/crowdfunding/` dan port `FinanceLedger`.
3. Setelah 1 siklus rilis stabil & backup terverifikasi, hapus `src/modules/donation/`, *drop* kolom legacy (`crowdfundingCampaignId`, `status`, `financialTransactionId`), dan *drop* tabel `CrowdfundingCampaign`.

---

## Util Bersama yang Sudah Diekstrak
- `src/core/utils/slug.ts` (`slugifyTitle`)
- `src/core/security/richText.ts` (`isSafeRichTextHref`)
- `src/security/hmacWebhookVerifier.ts` (`computeHmacSha256Hex`, `verifyHmacSha256Signature`)
- `src/core/constants/finance.ts` (`CENTRAL_MASJID_ID`, `LEGACY_CASHBOOK_REF_PREFIX`, `buildLegacyCashbookRef`)
