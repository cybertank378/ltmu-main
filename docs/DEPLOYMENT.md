# Deployment, Infrastructure & Operations Guide (`DEPLOYMENT.md`)

## 1. Topologi Infrastruktur Produksi (Docker + Cloudflare Tunnel + Traefik)
Direktori `nginx/` dan `infra/` telah dihapus. Portal `ltmnu-portal-app` berjalan sebagai container aplikasi yang bergabung ke **3 stack infrastruktur terpusat** melalui dua jaringan Docker eksternal (`saas-network` dan `saas-db-network`):

```text
[Internet / User]
        │ (HTTPS / TLS Termination di Cloudflare Edge)
        ▼
[Cloudflare Tunnel HA] (saas-cloudflared-1 & saas-cloudflared-2)
        │ (saas-network)
        ▼
[Traefik Reverse Proxy] (saas-traefik :80, entrypoint=web)
        │
        ├── Host(`www.ltmnukotatangerang.com`) ──▶ [ltmnu-portal-app :4000]
        ├── Host(`ltmnukotatangerang.com`)     ──▶ 301 Redirect ke https://www.ltmnukotatangerang.com
        └── Host(`takmirdigital.ltmnukotatangerang.com`) ──▶ [takmir-digital-app :4000]
                                                                    ▲
                 (Internal SSO BFF Proxy via saas-network) ─────────┘
        │
        ▼ (saas-db-network)
  ┌─────┴──────────────────────────────────────────┐
  ▼                                                ▼
[saas-pgbouncer :5432] (Transaction Pooling)   [saas-postgres :5432] (Direct / Migrations)
  └── Runtime Query (`DATABASE_URL`)             └── Prisma Migrate (`DIRECT_URL`) & Backup (`saas-db-backup`)
```

### Ringkasan 3 Stack Infrastruktur Terpusat
1. **Stack Edge & Routing (`docker-compose.yml` infra):**
   - `saas-traefik` (`traefik:latest`) pada `saas-network` dengan `entrypoints.web.address=:80` dan `exposedbydefault=false`.
   - `saas-cloudflared-1` & `saas-cloudflared-2` (`cloudflare/cloudflared:latest`) sebagai konektor Cloudflare Tunnel HA — tidak perlu membuka port 80/443 publik maupun mengurus sertifikat Let's Encrypt di host.
2. **Stack Database (`docker-compose.db.yml`):**
   - `saas-postgres` (`postgres:16-alpine`) pada `saas-db-network` (`max_connections=300`, `shared_buffers=512MB`, `scram-sha-256`, init script `./db-init`).
   - `saas-pgbouncer` (`edoburu/pgbouncer:v1.23.1-p0`) dengan `POOL_MODE=transaction`, `MAX_CLIENT_CONN=2000`, `DEFAULT_POOL_SIZE=20`, `MAX_PREPARED_STATEMENTS=100` (port internal `5432`, host lokal `127.0.0.1:6432`).
3. **Stack Monitoring & Backup (`docker-compose.ops.yml`):**
   - `saas-monitor` (`amir20/dozzle:latest`) pada `127.0.0.1:8080` untuk pemantauan log container secara real-time.
   - `saas-db-backup` (`prodrigestivill/postgres-backup-local:16`) pada `saas-db-network` yang mencadangkan seluruh cluster `saas-postgres` otomatis setiap hari (`@daily`) dengan retensi **7 hari, 4 minggu, 6 bulan** ke `./db-backups`.

## 2. Konfigurasi `docker-compose-ltmu.yml` Aplikasi (`ltmnu-portal-app`)
File compose aktif repositori adalah `docker-compose-ltmu.yml` dengan service `ltmnu-portal` (`ltmnu-portal-app`). Sesuai topologi **Dokploy VPS**, jaringan eksternal yang digunakan adalah **`dokploy-network`** dan **`saas-db-network`**:

```yaml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        NEXT_PUBLIC_PORTAL_URL: ${NEXT_PUBLIC_PORTAL_URL:-https://www.ltmnukotatangerang.com}
        NEXT_PUBLIC_R2_PUBLIC_URL: ${NEXT_PUBLIC_R2_PUBLIC_URL:-}
    container_name: ltmnu-portal-app
    hostname: ltmnu-portal
    restart: unless-stopped
    ports:
      - "127.0.0.1:4001:4000"
    env_file:
      - path: .env
        required: false
    environment:
      - NODE_ENV=production
      - PORT=4000
      - HOSTNAME=0.0.0.0
      - APP_URL=${APP_URL:-https://www.ltmnukotatangerang.com}
      - NEXT_PUBLIC_PORTAL_URL=${NEXT_PUBLIC_PORTAL_URL:-https://www.ltmnukotatangerang.com}
      - TAKMIR_API_BASE_URL=${TAKMIR_API_BASE_URL:-http://takmir-digital-app:4000/api}
      - DATABASE_URL=${DATABASE_URL}
      - DIRECT_URL=${DIRECT_URL}
    volumes:
      - ltmnu_uploads:/app/storage/uploads
      - ltmnu_private_storage:/app/storage/private
      - ./backups:/app/backups
    networks:
      - dokploy-network # gunakan saas-network untuk stack lokal/self-hosted
      - saas-db-network
    labels:
      - "traefik.enable=true"
      - "traefik.docker.network=dokploy-network" # gunakan saas-network untuk stack lokal/self-hosted

      # 1. Router utama untuk www.ltmnukotatangerang.com
      - "traefik.http.routers.ltmnu-www.rule=Host(`www.ltmnukotatangerang.com`)"
      - "traefik.http.routers.ltmnu-www.entrypoints=web"
      - "traefik.http.routers.ltmnu-www.service=ltmnu-portal"
      - "traefik.http.services.ltmnu-portal.loadbalancer.server.port=4000"

      # 2. Redirect permanen (301) ltmnukotatangerang.com -> https://www.ltmnukotatangerang.com
      - "traefik.http.routers.ltmnu-apex.rule=Host(`ltmnukotatangerang.com`)"
      - "traefik.http.routers.ltmnu-apex.entrypoints=web"
      - "traefik.http.routers.ltmnu-apex.middlewares=ltmnu-to-www"
      - "traefik.http.routers.ltmnu-apex.service=ltmnu-portal"
      - "traefik.http.middlewares.ltmnu-to-www.redirectregex.regex=^https?://ltmnukotatangerang\.com/(.*)"
      - "traefik.http.middlewares.ltmnu-to-www.redirectregex.replacement=https://www.ltmnukotatangerang.com/$${1}"
      - "traefik.http.middlewares.ltmnu-to-www.redirectregex.permanent=true"
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:4000/api/health || exit 1"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 25s

volumes:
  ltmnu_uploads:
  ltmnu_private_storage:

networks:
  dokploy-network:
    name: dokploy-network
    external: true
  saas-db-network:
    name: saas-db-network
    external: true
```

> **Catatan `Dockerfile`:** `ENV PORT=4000`, `EXPOSE 4000`, dan `HEALTHCHECK` pada `Dockerfile` sudah diselaraskan ke port `4000` agar cocok dengan label `loadbalancer.server.port=4000`.
> **Catatan Port Host:** `takmir-digital-app` sudah mengikat `127.0.0.1:4000:4000`, sehingga `ltmnu-portal-app` memakai `127.0.0.1:4001:4000` (atau hapus blok `ports` karena Traefik merutekan trafik secara internal lewat `saas-network`).

## 3. Daftar Environment Variables (Template `.env.example`)
File `.env.example` sudah tersedia di root repositori. Gunakan template berikut saat menyiapkan `.env` di server (jangan pernah meng-commit nilai kredensial asli ke Git):

```env
# --- Core & Database (via saas-db-network) ---
NODE_ENV=production
# Runtime app via PgBouncer (POOL_MODE=transaction)
DATABASE_URL="postgresql://<db_user>:<db_password>@saas-pgbouncer:5432/db_ltmnu_portal?schema=public&pgbouncer=true"
# Direct connection ke PostgreSQL untuk Prisma Migrate (DDL / advisory lock)
DIRECT_URL="postgresql://<db_user>:<db_password>@saas-postgres:5432/db_ltmnu_portal?schema=public"

# --- URL & Security ---
APP_URL="https://www.ltmnukotatangerang.com"
NEXT_PUBLIC_PORTAL_URL="https://www.ltmnukotatangerang.com"
JWT_SECRET="ganti-dengan-minimal-32-karakter-acak-kuat"
# Shared SSO Session Secret (WAJIB sama dengan SESSION_SECRET di Takmir Digital)
SESSION_SECRET="ganti-dengan-shared-session-secret-yang-sama-dengan-takmir-digital"

# --- SSO Takmir Digital (internal via saas-network) ---
TAKMIR_API_BASE_URL="http://takmir-digital:4000/api"
AUTH_COOKIE_NAME="takmir_session"
# Gunakan .ltmnukotatangerang.com (dengan titik di depan) agar sesi berlaku lintas www & takmirdigital
SSO_COOKIE_DOMAIN=".ltmnukotatangerang.com"
SSO_COOKIE_SECURE=true
SSO_AUTH_COOKIE_NAME="takmir_session"
SSO_REFRESH_COOKIE_NAME="refresh_token"
SSO_ACCESS_TOKEN_MAX_AGE_SECONDS=3600
SSO_REFRESH_TOKEN_MAX_AGE_SECONDS=2592000

# --- Storage (Cloudflare R2 / S3 / Local) ---
STORAGE_DRIVER="r2"
STORAGE_ROOT="storage/uploads"
R2_ACCOUNT_ID="<cloudflare-r2-account-id>"
# WAJIB berupa URL endpoint valid, BUKAN secret key
R2_ENDPOINT="https://<cloudflare-r2-account-id>.r2.cloudflarestorage.com"
R2_ACCESS_KEY_ID="<r2-access-key-id>"
R2_SECRET_ACCESS_KEY="<r2-secret-access-key>"
R2_BUCKET_NAME="takmir-digital"
R2_PREFIX="takmir-digital"
R2_PUBLIC_URL="https://<pub-id>.r2.dev"
NEXT_PUBLIC_R2_PUBLIC_URL="https://<pub-id>.r2.dev"
PRIVATE_STORAGE_ROOT="./storage/private"
LOCAL_MEDIA_ROOT="./public/uploads/media"

# --- SMTP Email ---
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="ltmnukotatangerang@gmail.com"
SMTP_PASS="<gmail-app-password>"
SMTP_FROM="Verifikasi TakmirDigital LTMNU <no-reply@ltmnukotatangerang.com>"

# --- Webhook ---
PAYMENT_WEBHOOK_SECRET=""
QRIS_WEBHOOK_SECRET=""
```

## 4. Alur Deployment Urutan Penuh (Infrastructure → Database → App)

### Tahap 1: Jalankan Stack Infrastruktur Dasar (Jika Belum Aktif)
```bash
# 1. Jalankan Edge Proxy (Traefik + Cloudflare Tunnel HA) -> membentuk saas-network
docker compose -f docker-compose.yml up -d

# 2. Jalankan Database Cluster (PostgreSQL 16 + PgBouncer) -> membentuk saas-db-network
docker compose -f docker-compose.db.yml up -d

# 3. Jalankan Ops Stack (Dozzle Log Monitor + Postgres Auto Backup)
docker compose -f docker-compose.ops.yml up -d
```

### Tahap 2: Pastikan Database `db_ltmnu_portal` Tersedia di `saas-postgres`
```bash
docker exec -it saas-postgres psql -U saas_admin -d postgres -c "SELECT datname FROM pg_database WHERE datname = 'db_ltmnu_portal';"
# Jika belum ada, buat database dan pastikan role/user terdaftar di pgbouncer.user_lookup
```

### Tahap 3: Build, Deploy & Migrasi `ltmnu-portal-app`
```bash
# 1. Build & jalankan container aplikasi portal
docker compose -f docker-compose-ltmu.yml up -d --build

# 2. Jalankan migrasi Prisma menggunakan DIRECT_URL (langsung ke saas-postgres, melewati PgBouncer)
docker compose -f docker-compose-ltmu.yml exec ltmnu-portal sh -c 'DATABASE_URL="$DIRECT_URL" npx prisma migrate deploy'

# 3. (Opsional, instalasi pertama) Seed master wilayah 13 kecamatan & 104 kelurahan
docker compose -f docker-compose-ltmu.yml exec ltmnu-portal npm run prisma:seed

# 4. Verifikasi healthcheck & redirect apex -> www
docker compose -f docker-compose-ltmu.yml exec ltmnu-portal wget -qO- http://127.0.0.1:4000/api/health
curl -I https://ltmnukotatangerang.com
```

## 5. Monitoring & Backup Operasional
- **Log Real-Time:** Akses Dozzle (`saas-monitor`) melalui SSH tunnel ke `127.0.0.1:8080` untuk memantau log `ltmnu-portal-app`, `saas-traefik`, `saas-pgbouncer`, dan `saas-postgres`.
- **Backup Terjadwal:** Dikelola otomatis oleh `saas-db-backup` (`docker-compose.ops.yml`) secara harian (`@daily`) dengan retensi 7 hari / 4 minggu / 6 bulan di `./db-backups`. Skrip lokal `scripts/backup-db.sh` di repositori hanya bersifat cadangan manual/ad-hoc jika diperlukan ekspor ke R2/S3.

## 6. Checklist Pre-Release Produksi
- [ ] `npm run lint` dan `npm run test` lulus 100%.
- [ ] `/api/auth/dev-login` dipastikan menolak request saat `NODE_ENV=production`.
- [ ] `DATABASE_URL` menunjuk ke `saas-pgbouncer:5432` dan `DIRECT_URL` menunjuk ke `saas-postgres:5432` (`prisma.config.ts` mendukung `DIRECT_URL` untuk migrasi).
- [ ] `JWT_SECRET`, `SESSION_SECRET`, `R2_ENDPOINT` (format URL valid), dan kredensial SMTP sudah benar serta bukan nilai default development.
- [ ] `SSO_COOKIE_DOMAIN=".ltmnukotatangerang.com"` dan `SSO_COOKIE_SECURE=true` aktif di produksi.
- [ ] `Dockerfile` (`PORT=4000`) dan `docker-compose-ltmu.yml` (`dokploy-network`, `saas-db-network`, label Traefik `ltmnu-www` & `ltmnu-apex`) sudah selaras.
- [ ] Cloudflare Tunnel (`saas-cloudflared-1` & `saas-cloudflared-2`) merutekan `ltmnukotatangerang.com` & `www.ltmnukotatangerang.com` ke `http://saas-traefik:80`.
- [ ] Akses ke `https://ltmnukotatangerang.com` mengembalikan `301 Moved Permanently` ke `https://www.ltmnukotatangerang.com`.
- [ ] Container `ltmnu-portal-app` berstatus `healthy` dan `/api/health` mengembalikan HTTP 200.
