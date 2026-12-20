# ISSUE-005: Modern Anti-Slop Responsive UI & Premium Subdomain Bridge

**Prioritas:** High | **Label:** `ui-ux`, `responsive`, `react-19`, `premium`

## Deskripsi
Membangun Design System di `src/shared-ui/` yang dinamis, modern, bebas *AI slop*, responsif sempurna di Desktop/Tablet/Mobile, bebas *hydration error*, serta menampilkan integrasi akses langsung ke subdomain Keuangan Premium masjid.

## Checklist Teknis
- [x] Konfigurasi design tokens Tailwind CSS 4 (`src/styles/globals.css`) dengan palet warna LTMNU dan tipografi editorial.
- [x] Bangun primitives `src/shared-ui/components/*` dan layout `AppLayout.tsx`, `AppSidebar.tsx`, `AppTopbar.tsx` tanpa API React yang *deprecated*.
- [x] Implementasi dashboard berbasis role: `SuperAdminDashboard.tsx`, `AdminLtmnuDashboard.tsx`, `PengurusMasjidDashboard.tsx`.
- [x] Tambahkan kartu status Premium pada `PengurusMasjidDashboard.tsx` yang mengarahkan langsung (SSO) ke `https://[slug-masjid].ltmnukotatangerang.com`.
- [x] Audit zero hydration mismatch di seluruh route publik dan dashboard.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] Lulus uji tampilan pada viewport Mobile (375px), Tablet (768px), dan Desktop (1440px) tanpa *horizontal overflow*.
- [x] Zero console warning terkait React Hydration atau Deprecated API di mode production build (`npm run build`).
- [x] Navigasi ke subdomain premium dari dashboard berhasil masuk tanpa halaman login ulang.
