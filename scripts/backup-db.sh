#!/usr/bin/env bash
set -euo pipefail

# Konfigurasi melalui Environment Variables (tanpa hardcoded credentials)
: "${DATABASE_URL:?DATABASE_URL wajib diatur sebelum menjalankan backup}"

BACKUP_DIR="${BACKUP_DIR:-/var/backups/ltmnu-postgres}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +"%Y%m%dT%H%M%SZ")"
BACKUP_FILE="${BACKUP_DIR}/ltmnu_db_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "[backup-db] Memulai pg_dump terkompresi ke ${BACKUP_FILE}..."
pg_dump "${DATABASE_URL}" --no-owner --no-acl | gzip -9 > "${BACKUP_FILE}"

# Verifikasi integritas arsip gzip
gzip -t "${BACKUP_FILE}"
echo "[backup-db] Verifikasi gzip berhasil ($(du -h "${BACKUP_FILE}" | cut -f1))."

# Sinkronisasi opsional ke Cloudflare R2 / AWS S3 jika S3_BACKUP_BUCKET tersedia
if [[ -n "${S3_BACKUP_BUCKET:-}" ]]; then
  ENDPOINT_FLAG=()
  if [[ -n "${S3_ENDPOINT:-}" ]]; then
    ENDPOINT_FLAG=(--endpoint-url "${S3_ENDPOINT}")
  fi
  echo "[backup-db] Mengunggah backup ke s3://${S3_BACKUP_BUCKET}/backups/..."
  aws s3 cp "${BACKUP_FILE}" "s3://${S3_BACKUP_BUCKET}/backups/$(basename "${BACKUP_FILE}")" \
    "${ENDPOINT_FLAG[@]}" \
    --only-show-errors
  echo "[backup-db] Sinkronisasi ke object storage selesai."
fi

# Rotasi retensi lokal (hapus arsip lebih lama dari RETENTION_DAYS)
find "${BACKUP_DIR}" -type f -name "ltmnu_db_*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
echo "[backup-db] Rotasi retensi ${RETENTION_DAYS} hari selesai."
