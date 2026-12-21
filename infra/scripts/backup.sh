#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/khitameraat"
UPLOAD_DIR="/var/lib/khitameraat/uploads"
DB_NAME="${DB_NAME:-khitameraat}"
STAMP=$(date +%F-%H%M)

mkdir -p "$BACKUP_DIR"

# Dump MySQL database (relies on /root/.my.cnf or ~/.my.cnf credentials)
mysqldump --single-transaction --quick "$DB_NAME" | gzip > "$BACKUP_DIR/db-$STAMP.sql.gz"

# Archive uploaded WebP media assets
if [ -d "$UPLOAD_DIR" ]; then
  tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$UPLOAD_DIR" .
fi

# Keep last 14 days locally
find "$BACKUP_DIR" -type f -mtime +14 -delete

echo "Backup completed: $STAMP"
