# System Architecture & Technical Design

## 1. Arsitektur Hexagonal (Ports & Adapters)
Struktur kode mengikuti pemisahan tanggung jawab ketat sesuai pohon direktori proyek:

1. **Domain Layer (`src/modules/<module>/domain/`):**
   * Berisi `entities/`, `value-objects/`, `dto/`, `interfaces/` (Ports), `policies/`, `mappers/`, dan `builders/`.
   * **Aturan:** Bebas dari ketergantungan framework (tidak boleh mengimpor `next/*` atau `@prisma/client` secara langsung).
2. **Application Layer (`src/modules/<module>/application/`):**
   * Berisi `usecases/` (extends `BaseUseCase`) dan `services/` (extends `BaseService`).
   * Mengorkestrasi aturan bisnis, transaksi (`DatabaseTransaction`), dan kebijakan otorisasi (`validateAuthorization`).
3. **Infrastructure Layer (`src/modules/<module>/infrastructure/`):**
   * Berisi `repo/` (Prisma 7 adapter), `http/` (`Controller` extends `BaseController`), dan `validators/` (Zod schema).
4. **Presentation Layer (`src/modules/<module>/presentation/` & `src/sections/<module>/`):**
   * Hooks API (`use<Module>Api.ts`) dan komponen UI berbasis **Atomic Design** (`atoms` -> `molecules` -> `organisms` -> `pages`).

## 2. Routing, Multi-Tenant Wildcard & Proxy (`src/proxy.ts`)
Pada Next.js 16.5.1, intercept request dilakukan melalui `src/proxy.ts`:
* **Domain Utama (`ltmnukotatangerang.com`):** Memeriksa keberadaan cookie SSO `auth_token` pada route `(protected)/dashboard/*`, menyuntikkan *Security Headers*, dan membangun *request context* (`runWithRequestContext.ts`).
* **Wildcard Subdomain (`*.ltmnukotatangerang.com`):** Reverse Proxy (Nginx/Cloudflare) meneruskan seluruh subdomain non-reserved (selain `www`, `api`, `takmirdigital`) ke Tenant Middleware. Tenant Middleware mengekstrak `subdomain_slug`, memvalidasi status `is_premium` dan masa aktif langganan, lalu menyuntikkan `tenantMasjidId` ke konteks request.

## 3. Skema Database (`prisma/schema.prisma`)

### A. Database Portal (`db_ltmnu_portal` — Domain Utama)
Relasi ke user dan masjid menggunakan **Logical Foreign Key** (`externalUserId`, `externalMasjidId`):

| Model Prisma | Field Kunci | Keterangan |
| :--- | :--- | :--- |
| `Article` | `id`, `title`, `slug`, `content`, `status`, `authorUserId`, `deletedAt` | CMS Berita & Publikasi |
| `Campaign` | `id`, `type` (`MONEY` \| `GOODS_OFFER` \| `GOODS_REQUEST`), `title`, `slug`, `creatorUserId`, `masjidId`, `targetAmount`, `collectedAmount`, `status`, `version` | Induk Crowdfunding & Hibah (`version` untuk Optimistic Locking) |
| `CampaignItem` | `id`, `campaignId`, `itemName`, `category`, `condition`, `qtyTotal`, `qtyAvailable`, `unit`, `documentId`, `sourceAssetId?` | Detail barang hibah (opsional terhubung ke aset inventaris masjid) |
| `GoodsClaim` | `id`, `campaignItemId`, `requesterUserId`, `requesterMasjidId`, `qtyRequested`, `status`, `handoverDocumentId`, `reviewedByUserId` | Alur klaim & bukti serah terima barang |
| `Donation` | `id`, `campaignId`, `donorUserId?`, `donorName`, `amount`, `paymentStatus`, `paymentRef` | Transaksi donasi uang |
| `PrivateDocument` | `id`, `storagePath`, `mimeType`, `ownerUserId`, `accessPolicy` | File privat yang diakses via `/api/files/[documentId]` |
| `AuditLog` | `id`, `actorUserId`, `action`, `resource`, `resourceId`, `ipAddress`, `metadata`, `createdAt` | Jejak audit ISO 27001 |

### B. Ekstensi Database Premium (`db_takmirdigital` — Subdomain Tenant)
Seluruh tabel di bawah wajib memiliki kolom `masjidId` (indeks komposit) untuk isolasi multi-tenant:

| Model / Tabel | Field Kunci | Keterangan |
| :--- | :--- | :--- |
| `TenantSubscription` | `id`, `masjidId`, `subdomainSlug` (unique), `customDomain?`, `tier` (`BASIC` \| `PREMIUM` \| `PRO`), `status`, `expiredAt` | Pengatur aktif/tidaknya subdomain & fitur berbayar |
| `FinanceLedger` | `id`, `masjidId`, `walletType` (`OPERASIONAL` \| `PEMBANGUNAN` \| `YATIM` \| `SOSIAL`), `type` (`IN` \| `OUT`), `amount`, `category`, `proofDocId`, `recordedByUserId`, `transactionDate` | Buku kas multi-dompet masjid |
| `ZiswafRecord` | `id`, `masjidId`, `ziswafType`, `muzakkiName`, `amountMoney`, `amountRiceKg`, `receiptCode`, `distributedTo` | Pencatatan Zakat, Infak, Sedekah & Wakaf |
| `QurbanParticipant` | `id`, `masjidId`, `yearHijri`, `animalType`, `groupCode`, `participantName`, `status`, `couponQrHash` | Manajemen Kurban & validasi kupon QR |
| `MasjidAsset` | `id`, `masjidId`, `assetCode`, `name`, `condition`, `qty`, `qrCodeHash`, `isPublishedToHibah`, `linkedCampaignId?` | Inventaris aset terhubung 1-klik ke Bursa Hibah |
| `OfficerSchedule` | `id`, `masjidId`, `role` (`IMAM` \| `KHATIB` \| `MUADZIN`), `officerName`, `whatsappNumber`, `scheduleDate`, `reminderSentAt` | Jadwal petugas & log pengingat WA |
| `FacilityBooking` | `id`, `masjidId`, `facilityName`, `bookerName`, `startTime`, `endTime`, `infaqAmount`, `ledgerId?`, `status` | Reservasi aula/fasilitas terhubung ke kas |

## 4. Desain UI Modern & Anti-Slop (`src/shared-ui/` & `src/styles/globals.css`)
* **Identitas Visual:** Palet hijau zamrud LTMNU terukur (`oklch` di Tailwind CSS 4 `@theme`), permukaan bersih (*warm off-white* / *slate*), tipografi editorial tegas, dan kontras WCAG AA+.
* **Anti-Slop Principles:**
  * Dilarang menggunakan *glassmorphism* berlebihan, gradasi neon generik, atau kartu dengan bayangan tebal tak bermakna.
  * Tata letak editorial untuk CMS, *data-dense clean cards* untuk katalog hibah barang, serta *high-contrast readable typography* untuk Display TV Masjid (`16:9` agar terbaca dari jarak 10+ meter).
* **Responsive Breakpoints:**
  * **Mobile (<768px):** Navigasi *bottom-sheet / drawer*, kartu vertikal penuh, tombol aksi minimal 44x44px.
  * **Tablet (768px–1279px):** Grid 2 kolom, sidebar *collapsible*.
  * **Desktop (>=1280px):** Sidebar persisten (`AppSidebar.tsx`), *multi-column bento/table view* dengan filter cepat.
* **Zero Hydration Mismatch:**
  * Dilarang merender `new Date()`, `Math.random()`, atau `window` langsung pada render awal SSR.
  * Gunakan format tanggal deterministik berbasis zona waktu `Asia/Jakarta` (`src/libs/DateUtils.ts`).
