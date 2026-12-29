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

## 3. Configure Environment Secrets (GitHub Secrets or Manual `/etc/khitameraat/server.env`)

If deploying via GitHub Actions (`.github/workflows/deploy.yml`), add the following repository/environment **GitHub Secrets** (or populate `/etc/khitameraat/server.env` directly with `chmod 600`):

- **VPS SSH:** `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, and optional `VPS_PORT` (defaults to `22`)
- **Database & Security:** `DB_URL` (`jdbc:mysql://localhost:3306/khitameraat?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`), `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (random 64-char secret)
- **Domain & CORS:** `SITE_BASE_URL` (e.g. `https://www.khitameraat.com`), `CORS_ALLOWED_ORIGINS` (e.g. `https://www.khitameraat.com`)
- **Email Alerts (SMTP):** `MAIL_ENABLED` (`true`), `MAIL_FROM`, `MAIL_TO`, `SMTP_HOST`, `SMTP_PORT` (`587`), `SMTP_USERNAME`, `SMTP_PASSWORD`
- **OpenAI Assistant:** `OPENAI_API_KEY`, optional `OPENAI_BASE_URL`, optional `OPENAI_MODEL` (defaults to `gpt-4o-mini`)
- **Cloudflare Turnstile:** `TURNSTILE_ENABLED` (`true`), `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY`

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

## 6. Post-Deploy Production SEO Verification

After TLS is issued with Certbot:

1. Uncomment `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;` in `infra/nginx/khitameraat.conf`, run `sudo nginx -t && sudo systemctl reload nginx`.
2. Re-run `./infra/scripts/deploy.sh` once backend is up on `:8080` so `prerender.mjs` hydrates live projects, team, testimonials, and partner brands directly into `/var/www/khitameraat/*.html`.
3. Verify live HTTP & crawler responses from shell:
   - `curl -I https://khitameraat.com/` -> `301` to `https://www.khitameraat.com/`
   - `curl -I https://www.khitameraat.com/team` -> `301` to `https://www.khitameraat.com/about`
   - `curl -I https://www.khitameraat.com/admin` -> includes `X-Robots-Tag: noindex, nofollow`
   - `curl -I https://www.khitameraat.com/non-existent-path` -> HTTP `404` with `X-Robots-Tag: noindex, nofollow`
   - `curl -fsS https://www.khitameraat.com/robots.txt` & `https://www.khitameraat.com/sitemap.xml`
4. Submit `https://www.khitameraat.com/sitemap.xml` in Google Search Console, verify rich snippets in Google Rich Results Test (`HomeAndConstructionBusiness`, `CreativeWork`, `Service`, `Review`, `BreadcrumbList`), and ensure the Google Business Profile (`Office # 431, Block D, Satellite Town, Rawalpindi`) links to `https://www.khitameraat.com`.

> **Initial content & first-login reminder:** On a fresh database, Flyway `V1`–`V13` and the bundled content seeder (`SEED_ENABLED=true` by default) automatically populate the 5 portfolio projects, 10 team members, 5 role categories, 6 featured testimonials, and baseline AI Advisor training settings from bundled offline assets (zero test data, zero external fetch needed). After first boot, immediately log in as `sadmin` / `admin` and rotate default passwords via `/admin` -> Password.
