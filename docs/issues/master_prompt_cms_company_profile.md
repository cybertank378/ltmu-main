# Master Prompt: CMS Website Company Profile & Landing Page

Salin dan tempel prompt di bawah ini ke AI Coding Agent (Cursor, Claude Code, Antigravity IDE, dll.) untuk membangun **CMS Website Company Profile** secara bertahap dengan standar **Hexagonal Architecture**, **Atomic Design**, dan **TDD**.

---

## 1. Master Prompt (Eksekusi Awal & Fase 1)

```markdown
Bertindaklah sebagai Principal Full-Stack Software Architect yang ahli dalam ekosistem Next.js App Router, TypeScript Strict, dan Hexagonal Architecture.

Tugasmu adalah membangun sebuah **Content Management System (CMS) untuk Website Company Profile & Landing Page** yang modern, aman, berperforma tinggi, dan mudah dikelola oleh tim non-teknis.

### 1. Tech Stack & Ekosistem
- **Framework:** Next.js App Router (Server Components, Server Actions, Standalone Build, `src/proxy.ts`) & React Latest
- **Bahasa:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS (Modern Anti-Slop Responsive UI untuk Desktop, Tablet, dan Mobile)
- **Database & ORM:** PostgreSQL + Prisma ORM (menggunakan driver adapter `@prisma/adapter-pg` dan `prisma.config.ts`)
- **Validasi Schema:** Zod
- **Autentikasi & Keamanan:** Argon2 (password hashing) + Jose (JWT/HttpOnly Cookie Session) dengan RBAC
- **Storage Media:** S3-Compatible Object Storage (Cloudflare R2 / AWS S3) dengan fallback Local Storage + konversi otomatis ke WebP (`sharp`)
- **Testing & Linting:** Vitest (Unit/Integration Testing dengan pola Arrange-Act-Assert `*.spec.ts`) & Biome.js

### 2. Standar Arsitektur & Kualitas Kode (Wajib Dipatuhi)
1. **Hexagonal Architecture (Ports & Adapters):** Pisahkan kode secara tegas ke dalam 4 layer:
   - `src/domain/`: Entities, Value Objects, Policies, dan Domain Errors (murni TypeScript, tanpa dependensi Next.js/Prisma).
   - `src/application/`: Use Cases dan Ports/Interfaces (Repository & Service interfaces) dengan Dependency Injection.
   - `src/infrastructure/`: Implementasi konkret (Prisma Repositories, Argon2 Hasher, Jose Token Service, S3/Local Storage Adapter, Sharp Image Processor, Next Cache Revalidator).
   - `src/presentation/`: Komponen UI (Atomic Design), Server Actions, dan Zod Validators.
2. **Atomic Design untuk UI:** Organisasi komponen di `src/presentation/components/` wajib mengikuti pola `atoms/`, `molecules/`, dan `organisms/` (termasuk `organisms/landing/` untuk blok landing page dinamis: `HeroSection`, `AboutSection`, `ServicesSection`, `PortfolioSection`, `TestimonialsSection`, `FaqSection`, `LatestNewsSection`, dan `ContactLeadSection`).
3. **Strict TypeScript & Clean Code:**
   - Dilarang keras menggunakan tipe `any`.
   - Dilarang membuat *barrel exports* (`index.ts`) demi performa *tree-shaking* dan *build*.
   - Dilarang menggunakan `dangerouslySetInnerHTML`. Konten *Rich Text* wajib disimpan dalam format JSON terstruktur (Tiptap/ProseMirror JSON AST) dan dirender menggunakan komponen React `RichTextRenderer.tsx` yang aman.
   - Dilarang menggunakan API React yang *deprecated* (`React.forwardRef`, `defaultProps`, `useFormState`) dan pastikan zero React Hydration Mismatch.
4. **TDD Readiness:** Setiap Use Case wajib diuji secara terisolasi menggunakan Vitest (`*.spec.ts`) dengan komentar eksplisit `// Arrange`, `// Act`, `// Assert`.

### 3. Kebutuhan Fungsional (Core Features)
#### A. Manajemen Konten & Editorial
1. **Dynamic Page & Section Builder:** Kelola konten *Hero*, *About Us*, *Services*, *Portfolio*, *Testimonials*, *FAQ*, *Latest News*, dan *Contact* berbasis blok JSON terstruktur per bahasa (`id` dan `en`).
2. **Blog / Berita:** CRUD artikel dengan kategori, tag, status (`DRAFT`, `PUBLISHED`, `SCHEDULED`), serta **Draft Mode / Live Preview** bawaan Next.js (`/api/draft/enable` & `/api/draft/disable`).
3. **Media Library:** Unggah file dengan validasi MIME & ukuran via Zod, konversi otomatis ke WebP (`sharp`), penyimpanan R2/S3 dengan fallback lokal, dan manajemen *Alt Text* multi-bahasa.
4. **Multi-bahasa (i18n):** Dukungan konten dinamis minimal 2 bahasa (`id` dan `en`) yang terintegrasi dengan routing Next.js (`/[locale]/...`).
5. **Form & Leads Management:** Formulir kontak/penawaran menggunakan Next.js Server Actions dengan proteksi *rate limiting* & validasi Zod, tersimpan di PostgreSQL, dan memicu notifikasi email.

#### B. Performa & SEO (Native Next.js)
1. **Metadata API Dinamis:** Generate `title`, `description`, `openGraph`, `alternates` (`hreflang` & `canonical`) secara dinamis via `generateMetadata()`.
2. **Automasi SEO:** Generate `src/app/sitemap.ts` dan `src/app/robots.ts` secara dinamis dari database.
3. **Caching & Revalidasi:** Gunakan *On-Demand ISR* (`revalidateTag` / `revalidatePath`) setiap kali admin memperbarui konten.

#### C. Keamanan & Manajemen Akses
1. **RBAC (Role-Based Access Control):** 3 peran (`SUPER_ADMIN`, `EDITOR`, `AUTHOR`) yang divalidasi di `src/proxy.ts` dan di dalam setiap Use Case.
2. **Audit Log & Versioning:** Catat riwayat perubahan (`actorId`, `action`, `timestamp`, `beforeSnapshot`, `afterSnapshot`, `diffSummary`) dengan kemampuan **Rollback** konten.
3. **Proteksi Endpoint:** Validasi semua input via Zod, proteksi CSRF/XSS, header keamanan (CSP, HSTS, X-Frame-Options), dan *rate limiting* pada login serta form publik.

#### D. Pengaturan Global & Integrasi
1. **Site Settings:** Logo, favicon, kontak, tautan media sosial, dan konfigurasi *floating WhatsApp*.
2. **Analytics Integration:** Pengaturan aman untuk ID Google Analytics (GA4) / GTM menggunakan `@next/third-parties/google`.

### 4. Alur Eksekusi Bertahap (Phase-by-Phase)
Jangan kerjakan semua fase sekaligus. Ikuti urutan fase berikut:
- **Fase 1:** Fondasi Proyek, `schema.prisma`, `prisma.config.ts`, Auth (Argon2 + Jose HttpOnly Cookie), RBAC Policy, `src/proxy.ts`, dan Rate Limiter.
- **Fase 2:** Media Library (`S3StorageAdapter` + `LocalStorageAdapter` + `SharpImageProcessor` WebP) & `MediaPickerModal`.
- **Fase 3:** Dynamic Page & Section Builder (Landing Page Company Profile) + komponen Atomic Design + i18n (`/[locale]`).
- **Fase 4:** Blog / Berita, Kategori, Tag, `RichTextJsonEditor`, `RichTextRenderer` (Zero `dangerouslySetInnerHTML`), dan Draft Mode Live Preview.
- **Fase 5:** Form & Leads Management (Server Actions + Email), Audit Log & Rollback Snapshot, serta Global Site Settings (Floating WA + GA4/GTM).
- **Fase 6:** SEO Dinamis (`generateMetadata`, `sitemap.ts`, `robots.ts`), Security Hardening, dan verifikasi Standalone Build.

### 5. Aturan Verifikasi Setiap Akhir Fase
Di akhir setiap fase, kamu WAJIB:
1. Menjalankan `npx biome check .` (zero lint/format error).
2. Menjalankan `npm run test` (seluruh unit test `*.spec.ts` dengan pola AAA lulus).
3. Menjalankan `npm run build` (zero TypeScript error & zero hydration/deprecation warning).
4. Melaporkan ringkasan file yang dibuat dan hasil pengujian, lalu **BERHENTI** menunggu persetujuan saya sebelum lanjut ke fase berikutnya.

Mulai sekarang: inisialisasi struktur proyek dan langsung kerjakan **Fase 1**.
```

---

## 2. Prompt Transisi (Untuk Lanjut ke Fase Berikutnya)

Setelah satu fase selesai diverifikasi dan disetujui, kirim prompt singkat ini agar konteks AI Coding Agent tetap fokus:

```markdown
Fase X sudah diverifikasi dan disetujui.
Lanjutkan ke **Fase Y** sesuai spesifikasi di Master Prompt.
Pastikan tetap mematuhi Hexagonal Architecture, Atomic Design, Zero `any`, Zero Barrel Exports, Zero `dangerouslySetInnerHTML`, serta unit test Vitest pola AAA (`*.spec.ts`).
Akhiri dengan menjalankan `npx biome check .`, `npm run test`, dan `npm run build`, lalu laporkan hasilnya sebelum lanjut ke fase berikutnya.
```