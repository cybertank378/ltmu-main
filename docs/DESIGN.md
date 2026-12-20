# Design System & UI Architecture (`DESIGN.md`)

## 1. Prinsip Desain Visual
- **Identitas Visual:** Mengusung nuansa hijau zamrud khas Nahdlatul Ulama (`ltmnu-800` / emerald) dipadukan dengan latar netral terang (`#f6f8f5`) dan tipografi slate berkontras tinggi (`slate-900` / `slate-950`) untuk keterbacaan optimal.
- **Responsif & Mobile-First:** Mendukung navigasi desktop (sidebar admin & navbar publik) serta navigasi bawah mobile (`MobileBottomNav.tsx`).
- **Aksesibilitas:** Memanfaatkan `@radix-ui/react-slot`, kontras warna WCAG AA, serta struktur semantik HTML5.

## 2. Struktur Komponen (Atomic Design)
UI dibagi ke dalam dua area utama:
1. **`src/shared-ui/`** — Komponen desain dasar lintas fitur (`AppLayout.tsx`, `MobileBottomNav.tsx`, primitif tombol/form/layout). Catatan: folder ini dikecualikan dari `biome.json` dan `vitest.config.ts` sebagian — pertimbangkan untuk mengikutsertakannya kembali agar kualitas kode konsisten.
2. **`src/sections/<domain>/`** — Komponen spesifik domain yang dipecah ke tingkat `atoms/`, `molecules/`, `organisms/`, dan `utils/`:
   - `sections/hero/` — `HeroImageUploadField` & manajemen slider.
   - `sections/media/` — `MediaLibraryModal` (integrasi `/api/cms/media` & `/api/upload`).
   - `sections/editorial/` — `PublikasiManager` (integrasi TipTap 3 + Draft Mode).
   - `sections/cashbook/` — `FinanceManager` & grafik transparansi Recharts.
   - `sections/organization/` — Generator bagan struktur pengurus berbasis Mermaid (`buildOrgChartMermaid.ts`).
   - `sections/dashboard/` — `AdminSidebar` & utilitas `premiumBridge.ts`.

## 3. Pustaka UI & Visualisasi
- **Styling:** Tailwind CSS 4.3.3 dengan `@tailwindcss/turbopack` (`src/app/globals.css`).
- **Ikon:** `lucide-react`.
- **Rich Text Editor:** TipTap 3 (`@tiptap/react`, `starter-kit`, `extension-image`, `extension-link`, `extension-placeholder`).
- **Visualisasi Data:** `recharts` (grafik kas & donasi) dan `mermaid` (bagan struktur organisasi).

## 4. Pedoman Performa UI (Next.js 16 + React 19)
- Utamakan **React Server Components (RSC)** untuk halaman publik dan pengambilan data awal.
- Gunakan **Suspense boundaries** pada layout terproteksi (`src/app/(protected)/dashboard/layout.tsx`) dan komponen yang mengakses cookies/headers agar kompatibel dengan `cacheComponents: true`.
- Manfaatkan **React Compiler** (`reactCompiler: true`) — hindari memoization manual yang tidak perlu.
