# Project Planning: Portal LTMNU Kota Tangerang (`ltmnukotatangerang.com`)

## 1. Ringkasan Eksekutif
Proyek ini membangun ekosistem digital terintegrasi untuk LTMNU Kota Tangerang dengan dua domain utama dan wildcard subdomain:
1. **Single Sign-On (SSO) Consumer via BFF Proxy** pada `ltmnukotatangerang.com` yang terhubung ke `takmirdigital.ltmnukotatangerang.com` tanpa mengubah satu baris pun kode API eksisting di Takmir Digital.
2. **Sistem CMS Publik** (Berita, Artikel, Direktori Masjid 13 Kecamatan & 104 Kelurahan, Publikasi LTMNU Kota Tangerang).
3. **Sistem Hybrid Crowdfunding** yang mendukung **Donasi Uang** dan **Bursa Hibah Barang Antar-Masjid/Mushola** (contoh: Masjid A menghibahkan kelebihan sajadah/karpet ke Mushola B).
4. **Ekosistem Multi-Tenant Wildcard Subdomain Premium** (`[slug-masjid].ltmnukotatangerang.com`) untuk **Manajemen Keuangan Masjid/Mushola** serta fitur premium operasional lanjutan (ZISWAF, Kurban QR, Inventaris Aset terhubung ke Bursa Hibah, Jadwal Petugas + WA Reminder, Reservasi Fasilitas, dan Display TV Masjid).

## 2. Inisialisasi Proyek & Tech Stack
Gunakan perintah CLI resmi berikut untuk inisialisasi repositori:

```bash
npx create-next-app@16 ltmnu-portal \
  --ts \
  --app \
  --src-dir \
  --tailwind \
  --biome \
  --react-compiler \
  --cache-components \
  --import-alias "@/*" \
  --use-npm
```

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.5.1 (App Router) | Menggunakan `src/proxy.ts`, React Compiler, dan Cache Components |
| **UI & Styling** | React Latest + Tailwind CSS 4 | Modern Anti-Slop UI, Responsive (Desktop/Tablet/Mobile), Zero Hydration Issue |
| **Language** | TypeScript 7 (Strict Mode) | Dilarang menggunakan `any`, barrel exports, dan static-only class |
| **ORM & DB** | Prisma 7 (`prisma.config.ts`) | Database portal terpisah (`db_ltmnu_portal`) dengan logical FK ke `db_takmirdigital` |
| **Lint & Format** | Biome.js (`biome.json`) | Pengganti ESLint & Prettier |
| **Testing** | Vitest (`vitest.config.ts`) | TDD dengan pola Arrange-Act-Assert (`*.spec.ts`) |

## 3. Roadmap & Fase Implementasi

| Fase | Fokus Utama | Deliverable | Target |
| :--- | :--- | :--- | :--- |
| **Fase 1: Fondasi & SSO** | Setup Next.js 16, Prisma 7, Core Hexagonal (`src/core`), BFF Auth Proxy & Shared Cookie `.ltmnukotatangerang.com` | `ISSUE-001` | Minggu 1–2 |
| **Fase 2: Security & RBAC** | Implementasi `src/security` (Policy Engine, Audit Logger, Field/Scope Guard), ISO 27001 & OWASP Hardening | `ISSUE-004` | Minggu 2–3 |
| **Fase 3: Modul CMS** | Manajemen Artikel, Kategori, Publikasi, Direktori Masjid Publik, dan Export CSV UTF-8 BOM | `ISSUE-002` | Minggu 3–4 |
| **Fase 4: Hybrid Crowdfunding** | Modul Donasi Uang (Payment Gateway) & Hibah Barang Antar-Masjid (Offer, Request, Claim, Handover) | `ISSUE-003` | Minggu 5–7 |
| **Fase 5: UI Polish & Bridge** | Audit Anti-Slop UI, Responsivitas Desktop/Tablet/Mobile, Hydration Check, & Bridge Subdomain Premium | `ISSUE-005` | Minggu 8 |
| **Fase 6: Keuangan Premium & Wildcard** | Multi-Tenant Wildcard Subdomain (`*.ltmnukotatangerang.com`), Manajemen Multi-Kas, Laporan Transparansi & Subscription | `ISSUE-006` | Minggu 9–11 |
| **Fase 7: Ekosistem Premium Lanjutan** | ZISWAF, Kurban QR, Inventaris Aset-to-Hibah 1-Klik, Jadwal Petugas + WA, Reservasi Fasilitas, & Display TV Masjid | `ISSUE-007` | Minggu 12–14 |

## 4. Model Tiering Layanan (Freemium -> Premium -> Pro)

| Fitur | Gratis (Basic) | Premium (Mushola/Masjid) | Pro / Masjid Jami |
| :--- | :---: | :---: | :---: |
| Profil di Direktori LTMNU & SSO | Ya | Ya | Ya |
| Bursa Hibah Barang & Crowdfunding | Ya | Ya (+ Badge Terverifikasi) | Ya (+ Prioritas Tampil) |
| Subdomain `[slug].ltmnukotatangerang.com` | Tidak | Ya | Ya (+ Custom Domain) |
| Manajemen Keuangan & Laporan Kas | Tidak | Ya | Ya (+ Multi-Kas & Audit Trail) |
| Modul ZISWAF, Kurban QR & Inventaris Aset | Tidak | Ya | Ya |
| Display TV Masjid, Reservasi & Pengingat WA | Tidak | Tidak | Ya |

## 5. Manajemen Risiko
* **Perubahan API Takmir Digital:** Mitigasi dengan *Adapter Pattern* di layer `infrastructure` agar perubahan payload API Takmir Digital tidak merusak *domain layer* portal utama.
* **Konflik Cookie Lintas Subdomain:** Mitigasi dengan menetapkan atribut `Domain=.ltmnukotatangerang.com; HttpOnly; Secure; SameSite=Lax` secara konsisten di `src/app/api/auth/*`.
* **Stok Hibah Barang Race Condition:** Mitigasi menggunakan `PrismaTransaction.ts` dan `OptimisticLockError.ts` saat persetujuan klaim barang antar-masjid.
* **Isolasi Data Multi-Tenant:** Mitigasi dengan `scopeGuard.ts` dan wajib menyertakan filter `masjidId` di seluruh query keuangan premium agar tidak terjadi kebocoran data lintas masjid.
