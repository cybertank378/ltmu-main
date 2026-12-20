# API ↔ UI Integration Audit (`API_UI_INTEGRATION_AUDIT.md`)

Dokumen ini mencatat status integrasi akhir antara **REST API Endpoints**, **Modul Server Actions**, dan **Halaman App Router (`src/app/`)** pada repositori `ltmu-main` setelah penyelesaian **Tahap 1–6**.

## 1. Ringkasan Statistik Integrasi
- **Total REST API Endpoints:** 40
- **Terintegrasi langsung ke UI / Client Hooks:** 31 endpoint
- **Server-to-Server / Webhook / Infra (Wajar tanpa UI langsung):** 4 endpoint (`/api/health`, `/api/crowdfunding/webhooks/payment`, `/api/finance/webhooks/qris`, `/api/auth/dev-login`)
- **Delegasi Eksternal ke Takmir Digital (Sengaja tanpa UI lokal):** 5 endpoint (`/api/auth/register`, `/api/auth/verify-email`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/change-password`)
- **Gap Integrasi Kritis Tersisa:** 0 endpoint

## 2. Status Integrasi Fitur Utama (Tahap 3–5)

| Kategori | Endpoint | Status UI | Lokasi Integrasi |
| :--- | :--- | :--- | :--- |
| **SSO Login** | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Terintegrasi | `/login` (`AdminLoginForm`, `useAuthApi.ts`) |
| **SSO Siklus Akun** | `/api/auth/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/change-password` | Didelegasikan ke Takmir Digital | Tautan diarahkan ke `takmirdigital.ltmnukotatangerang.com` dari `/login` |
| **Direktori Publik** | `GET /api/public/dashboard`, `GET /api/public/directory`, `GET /api/public/export` | Terintegrasi | `/direktori` (`PublicDirectoryExplorer.tsx`) + tautan di navbar & footer |
| **Crowdfunding Hibah** | `POST /api/crowdfunding/claims/[id]/approve`, `POST /api/crowdfunding/claims/[id]/handover` | Terintegrasi | `/dashboard/crowdfunding` (`GoodsHibahClaimsPanel.tsx`, `useCrowdfundingApi.ts`) |
| **Dokumen Privat** | `GET /api/files/[documentId]` | Terintegrasi | `/dashboard/crowdfunding` (`openPrivateDocument`, error handling `401`/`403`/`404`) |
| **Trash / Restore** | `POST /api/contents/[id]/restore`, `POST /api/publications/[id]/restore` | Terintegrasi | `/dashboard/contents` (`ContentView.tsx`, `ContentRestorePanel.tsx`) & `/dashboard/publikasi` (`PublicationRestorePanel.tsx`) |
| **Keuangan Multi-Wallet** | `GET /api/finance/balances`, `POST /api/finance/transactions`, `GET /api/finance/reports/weekly` | Terintegrasi | `/dashboard/keuangan` (`MultiWalletFinancePanel.tsx`, `useFinanceApi.ts`) |
| **Ekosistem Premium** | `/api/premium/assets/[id]/publish-hibah`, `/api/premium/bookings`, `/api/premium/qurban/redeem`, `/api/premium/tv-summary` | Terintegrasi | `/dashboard/premium` (`PremiumEcosystemDashboard.tsx`) & `/tv` |

## 3. Matriks Halaman Dashboard (`/dashboard/*`) & Sumber Data

| Route Halaman | Mekanisme Data | Status Integrasi |
| :--- | :--- | :--- |
| `/dashboard` | Server Component + Statistik Agregat + Recharts | Terintegrasi |
| `/dashboard/hero` | `CmsCoreActions` + `/api/upload` (R2 WebP) | Terintegrasi |
| `/dashboard/profil` | `CmsCoreActions` + Mermaid Org Chart | Terintegrasi |
| `/dashboard/timeline` | `CmsCoreActions` (Timeline Organisasi) | Terintegrasi |
| `/dashboard/program` | `ProgramActions` (Program & Jadwal) | Terintegrasi |
| `/dashboard/publikasi` | `EditorialActions` + `usePublicationsApi` (Restore Trash) | Terintegrasi |
| `/dashboard/contents` | `useContentApi` (Tab Semua/Aktif/Sampah + Restore) | Terintegrasi |
| `/dashboard/crowdfunding` | `DonationActions` + `useCrowdfundingApi` (Hibah + Dokumen Privat) | Terintegrasi |
| `/dashboard/keuangan` | `CashbookActions` + `useFinanceApi` (`FinanceLedger` Multi-Wallet + Laporan Mingguan) | Terintegrasi |
| `/dashboard/premium` | `PremiumEcosystemDashboard` (Hibah, Booking, Kurban QR, ZISWAF) | Terintegrasi |
| `/dashboard/kotak-masuk` | `ContactActions` | Terintegrasi |
| `/dashboard/settings` | `CmsCoreActions` (`SUPER_ADMIN`) | Terintegrasi |
| `/dashboard/audit-log` | `CmsCoreActions` (`rollbackAuditAction`, `SUPER_ADMIN`) | Terintegrasi |
