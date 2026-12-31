#!/usr/bin/env bash
# Daily backup script for Kiteworx MongoDB + persistent uploads directory.
# Schedule via cron: 0 3 * * * /var/www/kiteworx/app/deploy/backup.sh >> /var/log/kiteworx-backup.log 2>&1
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/kiteworx}"
UPLOAD_ROOT="${UPLOAD_ROOT:-/var/www/kiteworx/uploads}"
DATE="$(date -u +%Y-%m-%d_%H%M)"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/uploads"

if [[ -n "${MONGO_URI:-}" ]]; then
  mongodump --uri="$MONGO_URI" --archive="$BACKUP_DIR/db/mongo_${DATE}.gz" --gzip
else
  echo "WARNING: MONGO_URI not set, skipping database dump."
fi

tar -czf "$BACKUP_DIR/uploads/uploads_${DATE}.tar.gz" -C "$UPLOAD_ROOT" .

find "$BACKUP_DIR/db" -name "*.gz" -mtime +"$RETENTION_DAYS" -delete
find "$BACKUP_DIR/uploads" -name "*.tar.gz" -mtime +"$RETENTION_DAYS" -delete

echo "Backup completed at $(date -u): $BACKUP_DIR"
