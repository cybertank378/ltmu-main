# Project Roadmap & Delivery Phases (`PHASES.md`)

| Fase | Fokus Utama | Status | Catatan Implementasi |
| :--- | :--- | :--- | :--- |
| **Fase 1** | Project Setup, Core Hexagonal & BFF SSO Proxy (`ISSUE-001`) | Selesai | API BFF `/api/auth/*` siap; portal fokus pada `/login` SSO sesuai keputusan produk (register & forgot/reset password dilakukan langsung di Takmir Digital). |
| **Fase 2** | Security ISO 27001, OWASP, RBAC/ABAC & Private Files (`ISSUE-004`) | Selesai | `policyEngine`, `scopeGuard`, `fieldGuard`, `rateLimiter`, `privateFileGuard`, CSP nonce tunggal di `src/proxy.ts`, dan guard 403 `/api/auth/dev-login` di produksi aktif. |
| **Fase 3** | CMS Publik, Profil Organisasi, Direktori Masjid & CSV Export (`ISSUE-002`) | Selesai | 13 halaman dashboard CMS + halaman publik interaktif `/direktori` (filter 13 kecamatan, kode kelurahan, jenis, paginasi, dan ekspor CSV UTF-8 BOM) aktif. |
| **Fase 4** | Hybrid Crowdfunding — Donasi Uang & Bursa Hibah Barang (`ISSUE-003`) | Selesai | Donasi uang atomik serta panel Bursa Hibah Barang (`approve` / `handover` dengan validasi Zod, dialog konfirmasi, dan pratinjau berita acara privat `/api/files/[documentId]`) aktif. |
| **Fase 5** | UI Responsive Premium & Company Profile (`ISSUE-005`) | Selesai | Layout publik multi-page, navigasi `/direktori`, Mermaid org chart, Recharts, timeline organisasi, dan TipTap editor telah berjalan. |
| **Fase 6** | Multi-Tenant Subdomain & Keuangan Multi-Wallet (`ISSUE-006`) | Selesai | `TenantResolver`, wildcard Traefik, serta panel `FinanceLedger` multi-wallet (`OPERASIONAL`, `PEMBANGUNAN`, `YATIM`, `SOSIAL`), grafik Recharts, dan laporan mingguan JSON/CSV/HTML aktif di `/dashboard/keuangan`. |
| **Fase 7** | Ekosistem Premium Lanjutan — ZISWAF, Kurban QR, Inventaris, Booking, TV (`ISSUE-007`) | Selesai | `/tv` dan `/dashboard/premium` (4 tab: Inventaris Hibah, Booking Fasilitas, Kurban QR, Kalkulator ZISWAF) aktif dan teruji. |
| **Fase 8** | **Hardening, Konsolidasi & Go-Live Readiness** | **Selesai** | `env.ts` & `seed.ts` terkonsolidasi tanpa password lokal, `Dockerfile` & `docker-compose.yml` selaras Traefik + PgBouncer (`DIRECT_URL`), `.env.example` & CI GitHub Actions siap, RBAC 2 peran (`SUPER_ADMIN` & `ADMIN_LTMNU`), serta `src/shared-ui` aktif di Biome/tsc/Vitest. |
