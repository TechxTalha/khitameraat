# Contabo VPS Deployment Runbook (Native Linux — No Docker)

Simple setup for Ubuntu 24.04 LTS on Contabo VPS.

## 1. Install Base Packages

- **Java 25 LTS** (Temurin / Oracle JDK 25 so `java -version` shows 25)
- **Node 22 LTS** & npm
- **MySQL 8** (`mysql-server`)
- **Nginx** (`nginx`) & **Certbot** (`certbot python3-certbot-nginx`)
- **Security:** `ufw` + `fail2ban`

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo systemctl enable --now fail2ban
```

## 2. Create App User, Directories & Database

```bash
sudo useradd --system --shell /usr/sbin/nologin khitameraat || true
sudo mkdir -p /opt/khitameraat /etc/khitameraat /var/www/khitameraat /var/lib/khitameraat/uploads
sudo chown -R khitameraat:khitameraat /opt/khitameraat /var/lib/khitameraat/uploads
```

Create the MySQL database and user:

```sql
CREATE DATABASE khitameraat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'khitameraat'@'localhost' IDENTIFIED BY 'STRONG_RANDOM_DB_PASSWORD';
GRANT ALL PRIVILEGES ON khitameraat.* TO 'khitameraat'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Configure Environment Secrets

Copy `server/.env.example` to `/etc/khitameraat/server.env` (`chmod 600`) and set:

- `SPRING_PROFILES_ACTIVE=prod`
- `DB_URL=jdbc:mysql://localhost:3306/khitameraat?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
- `DB_USERNAME=khitameraat`
- `DB_PASSWORD=<your-strong-db-password>`
- `JWT_SECRET=<random-64-char-secret>`
- `CORS_ALLOWED_ORIGINS=https://www.khitameraat.com`
- `MEDIA_UPLOAD_DIR=/var/lib/khitameraat/uploads`
- `TURNSTILE_ENABLED=true` and `TURNSTILE_SECRET_KEY=<your-turnstile-secret>`

## 4. Install Service & Nginx

```bash
sudo cp infra/systemd/khitameraat-server.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable khitameraat-server

sudo cp infra/nginx/khitameraat.conf /etc/nginx/sites-available/khitameraat.conf
sudo ln -sf /etc/nginx/sites-available/khitameraat.conf /etc/nginx/sites-enabled/khitameraat.conf
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Issue SSL certificates (or configure Cloudflare SSL Full Strict + Origin Cert):

```bash
sudo certbot --nginx -d khitameraat.com -d www.khitameraat.com
```

## 5. Deploy & Schedule Backups

Clone repository into `/opt/khitameraat/repo` and run:

```bash
chmod +x infra/scripts/deploy.sh infra/scripts/backup.sh
./infra/scripts/deploy.sh
```

Add a daily 3:00 AM backup cron job (`sudo crontab -e`) with MySQL credentials in `/root/.my.cnf` (`chmod 600`):

```cron
0 3 * * * /opt/khitameraat/repo/infra/scripts/backup.sh >> /var/log/khitameraat-backup.log 2>&1
```

> **Initial content & first-login reminder:** On a fresh database, Flyway `V1`–`V5` and the bundled content seeder (`SEED_ENABLED=true` by default) automatically populate the 5 portfolio projects, 10 team members, 5 role categories, and 6 featured testimonials from bundled offline WebP assets (zero test data, zero external fetch needed). After first boot, immediately log in as `sadmin` / `admin` and rotate default passwords via `/admin` -> Password.
