# ISSUE-002: Modul CMS Publik, Direktori Masjid & Export CSV

**Prioritas:** High | **Label:** `cms`, `directory`, `prisma`

## Deskripsi
Membangun modul CMS (Berita, Artikel, Publikasi) serta Direktori Publik Masjid Kota Tangerang (13 kecamatan, 104 kelurahan) lengkap dengan seeder CSV dan fitur ekspor CSV UTF-8 BOM.

## Checklist Teknis
- [x] Buat seeder `prisma/seed/data/` untuk 13 kecamatan, 104 kelurahan, 56 fasilitas, dan 28 indikator.
- [x] Implementasi Hexagonal Module `src/modules/publications/` (`domain`, `application`, `infrastructure`, `presentation`).
- [x] Implementasi endpoint publik `src/app/api/public/dashboard/route.ts`, `directory/route.ts`, dan `export/route.ts`.
- [x] Terapkan `'use cache'` + `cacheTag` untuk halaman portal publik `src/app/page.tsx`.
- [x] Bangun UI Atomic Design di `src/sections/publications/`.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `CreatePublicationUseCase.spec.ts` dan `CsvExportAdapter.spec.ts` lulus dengan pola AAA.
- [x] File CSV hasil ekspor terbuka rapi di Microsoft Excel tanpa karakter rusak (UTF-8 BOM valid).
- [x] Soft delete dan restore artikel berfungsi melalui `/api/publications/[id]/restore`.
