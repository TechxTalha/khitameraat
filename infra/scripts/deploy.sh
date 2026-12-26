#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${REPO_DIR:-/opt/khitameraat/repo}"
WEB_ROOT="/var/www/khitameraat"
APP_JAR="/opt/khitameraat/khitameraat-server.jar"

cd "$REPO_DIR"
git pull --ff-only

if [ -f /etc/khitameraat/server.env ]; then
  set -a
  source /etc/khitameraat/server.env
  set +a
fi

# Build pre-rendered frontend
cd "$REPO_DIR/client"
npm ci
npm run build
sudo mkdir -p "$WEB_ROOT"
sudo rsync -a --delete dist/ "$WEB_ROOT/"

# Build Spring Boot JAR
cd "$REPO_DIR/server"
./mvnw -DskipTests package
JAR_FILE=$(find target -maxdepth 1 -name 'khitameraat-server-*.jar' ! -name '*.original' | head -n 1)
sudo cp "$JAR_FILE" "$APP_JAR"
sudo chown khitameraat:khitameraat "$APP_JAR"

# Restart backend and reload Nginx
sudo systemctl restart khitameraat-server
sudo nginx -t
sudo systemctl reload nginx

echo "Deploy complete."
