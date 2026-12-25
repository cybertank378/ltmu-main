# TASKS — Checklist Pre-Release & Backlog

## Prioritas Tinggi (Verifikasi Server Produksi Dokploy VPS)
- [x] Jalankan `npx biome lint src prisma scripts tests` dan `npm run test` — lulus (`0 error`, `65/65` test file, `159/159` test passed).
- [x] Verifikasi `/api/auth/dev-login` menolak request (HTTP 403) saat `NODE_ENV=production`.
- [x] Pastikan `prisma.config.ts` memprioritaskan `DIRECT_URL` (melewati PgBouncer) dan `.env.example` lengkap tanpa rahasia hardcoded.
- [x] Verifikasi `Dockerfile` (`PORT=4000`, `EXPOSE 4000`, `HEALTHCHECK`) dan `docker-compose-ltmu.yml` (`dokploy-network`, `saas-db-network`, label Traefik `ltmnu-www` & `ltmnu-apex`).
- [ ] Isi `JWT_SECRET`, `SESSION_SECRET`, `R2_ENDPOINT` (URL valid), dan kredensial SMTP produksi riil di `.env` server.
- [ ] Pastikan `dokploy-network` dan `saas-db-network` aktif di server Dokploy VPS (`takmir-digital-app` di jaringan yang sama) serta Cloudflare Tunnel merutekan domain ke `http://saas-traefik:80`.
- [ ] Aktifkan dan uji `SSO_COOKIE_DOMAIN=".ltmnukotatangerang.com"` dan `SSO_COOKIE_SECURE=true` pada domain produksi.
- [ ] Uji redirect `301 Moved Permanently` dari `https://ltmnukotatangerang.com` ke `https://www.ltmnukotatangerang.com`.
- [ ] Verifikasi status container `ltmnu-portal-app` menjadi `healthy` (`/api/health` HTTP 200).

## Prioritas Menengah (Sinkronisasi Dokumentasi)
- [x] Perbarui `docs/PRD.md` (FR-01): tandai bahwa siklus akun didelegasikan ke Takmir Digital.
- [x] Perbarui `docs/ARCHITECTURE.md`: tandai `/dashboard/premium` & `/tv` sudah aktif, serta hapus catatan CSP statis di `next.config.ts`.
- [x] Perbarui `docs/DEPLOYMENT.md`: selaraskan `Dockerfile` port `4000`, `.env.example`, `docker-compose-ltmu.yml`, dan `dokploy-network` + `saas-db-network`.
- [x] Perbarui `docs/DESIGN.md`: hapus catatan bahwa `src/shared-ui/` dikecualikan dari Biome/Vitest.
- [x] Audit & sinkronkan `docs/DATABASE.md` dengan `prisma/schema.prisma` (39 model, 31 enum) dan `prisma/migrations/` (6 migrasi).

## Prioritas Rendah (Rilis Mayor Berikutnya)
- [x] Bersihkan 1 info non-blocking Biome `noUselessConstructor` pada `ContentEntity.ts` (`0 error`, `0 info`) dan tambahkan `!backups` di `biome.json`.
- [x] Susun rencana konsolidasi bertahap modul domain legacy di `docs/CONSOLIDATION_PLAN.md` (Fase 1–5 bridge selesai).
