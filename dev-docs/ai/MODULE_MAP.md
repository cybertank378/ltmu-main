# MODULE_MAP — Peta 23 Modul Domain (`src/modules/`)

| Kategori | Modul | Status | Catatan |
| :--- | :--- | :--- | :--- |
| **Core & Security** | `auth`, `audit`, `health`, `tenant`, `files` | Aktif | `auth` SSO BFF + lokal Argon2/JWT; `tenant` wildcard subdomain. |
| **CMS & Editorial** | `cms`, `content`, `editorial`, `publications`, `hero`, `media`, `settings` | Aktif (Tumpang-tindih) | `cms`, `content`, `editorial`, dan `publications` melayani kebutuhan konten serupa. |
| **Organisasi & Publik** | `organization`, `program`, `contact` | Aktif | Terhubung penuh ke publik & dashboard via Server Actions. |
| **Crowdfunding** | `crowdfunding`, `donation` | Aktif (Tumpang-tindih) | `crowdfunding` (REST API + hibah barang) vs `donation` (Server Actions + donasi uang). |
| **Keuangan** | `cashbook`, `finance` | Aktif (Tumpang-tindih) | `cashbook` (`FinancialTransaction` via Server Actions) vs `finance` (`FinanceLedger` multi-wallet via REST API). |
| **Ekosistem Premium** | `ziswaf`, `qurban`, `inventory`, `operations` | Aktif | Terintegrasi di `/dashboard/premium` (4 tab) dan `/tv`. |

## Halaman Dashboard (`src/app/(protected)/dashboard/*`)
- `/dashboard` — Ringkasan agregat & Recharts
- `/dashboard/hero` — Manajemen Hero Slider + upload WebP R2
- `/dashboard/profil` — Profil organisasi & Mermaid Org Chart
- `/dashboard/timeline` — Timeline organisasi
- `/dashboard/program` — Program prioritas & jadwal kegiatan
- `/dashboard/publikasi` — Artikel publikasi (TipTap 3 + Restore Trash)
- `/dashboard/contents` — Entitas konten (Semua / Aktif / Sampah + Restore)
- `/dashboard/crowdfunding` — Donasi uang, Bursa Hibah Barang & Dokumen Privat
- `/dashboard/keuangan` — Buku kas & `FinanceLedger` Multi-Wallet + laporan mingguan
- `/dashboard/premium` — Inventaris Hibah, Booking Fasilitas, Kurban QR, Kalkulator ZISWAF
- `/dashboard/kotak-masuk` — Pesan kontak masuk
- `/dashboard/settings` — Pengaturan situs (`SUPER_ADMIN`)
- `/dashboard/audit-log` — Audit log & rollback (`SUPER_ADMIN`)
