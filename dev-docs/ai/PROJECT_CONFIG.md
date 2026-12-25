# PROJECT_CONFIG — Infrastruktur, Port & Environment

## 1. Topologi Jaringan Docker
Portal `ltmnu-portal-app` bergabung ke **3 stack infrastruktur terpusat** melalui 2 external networks (`dokploy-network` dan `saas-db-network`):
1. **Stack Edge & Routing:** `saas-traefik` (`:80`, entrypoint `web`) + `saas-cloudflared-1` & `saas-cloudflared-2` (Cloudflare Tunnel HA).
2. **Stack Database:** `saas-postgres` (`postgres:16-alpine`, `max_connections=300`) + `saas-pgbouncer` (`edoburu/pgbouncer:v1.23.1-p0`, `POOL_MODE=transaction`).
3. **Stack Monitoring & Backup:** `saas-monitor` (`dozzle`, `127.0.0.1:8080`) + `saas-db-backup` (backup otomatis `@daily`, retensi 7 hari / 4 minggu / 6 bulan).

## 2. Layanan & Port
- **Container Aplikasi:** `ltmnu-portal-app` (`hostname: ltmnu-portal`)
- **Port Internal Container:** `4000` (`ENV PORT=4000`, `EXPOSE 4000`, `HEALTHCHECK http://127.0.0.1:4000/api/health`)
- **Port Host Lokal:** `127.0.0.1:4001:4000` (port `4000` host dipakai oleh `takmir-digital-app`)
- **Traefik Routers:**
  - `ltmnu-www`: `Host(www.ltmnukotatangerang.com)` -> `ltmnu-portal:4000`
  - `ltmnu-apex`: `Host(ltmnukotatangerang.com)` -> 301 Redirect ke `https://www.ltmnukotatangerang.com`

## 3. Environment Variables Wajib (Produksi)
Lihat `.env.example` di root repositori (dilarang commit kredensial asli):
- **Database:** `DATABASE_URL` (ke `saas-pgbouncer:5432?pgbouncer=true`) & `DIRECT_URL` (ke `saas-postgres:5432` untuk `prisma migrate deploy`)
- **Keamanan & URL:** `NODE_ENV=production`, `APP_URL`, `NEXT_PUBLIC_PORTAL_URL`, `JWT_SECRET` (min 32 karakter), `SESSION_SECRET` (harus sama dengan Takmir Digital)
- **SSO:** `TAKMIR_API_BASE_URL=http://takmir-digital:4000/api`, `SSO_COOKIE_DOMAIN=.ltmnukotatangerang.com`, `SSO_COOKIE_SECURE=true`
- **Storage:** `STORAGE_DRIVER=r2`, `R2_ACCOUNT_ID`, `R2_ENDPOINT` (format URL valid), `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`, `NEXT_PUBLIC_R2_PUBLIC_URL`
- **SMTP & Webhook:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PAYMENT_WEBHOOK_SECRET`, `QRIS_WEBHOOK_SECRET`

## 4. Perintah Operasional Utama
```bash
# Build & jalankan container
docker compose -f docker-compose-ltmu.yml up -d --build

# Migrasi database menggunakan DIRECT_URL
docker compose -f docker-compose-ltmu.yml exec ltmnu-portal sh -c 'DATABASE_URL="$DIRECT_URL" npx prisma migrate deploy'

# Seed master wilayah (13 kecamatan & 104 kelurahan)
docker compose -f docker-compose-ltmu.yml exec ltmnu-portal npm run prisma:seed

# Verifikasi lint, test, dan build
npx biome lint src prisma scripts tests && npm run test && npm run build
```
