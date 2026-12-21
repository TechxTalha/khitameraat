# KHI Tameraat (PVT) LTD — Web Platform

Full-stack web platform and CMS for **khitameraat.com**, rebuilding the current static frontend into a modernized, 3D-animated **Vite + React + Three.js** site backed by **Spring Boot** for Contabo VPS deployment.

See [PLAN.md](./PLAN.md) for the repository audit, architecture, and implementation roadmap.

---

## Goals

- **3D & Animated Frontend (`client/` — planned):** Vite, React, TypeScript, Three.js, and GSAP with mobile-safe performance and accessibility compliance.
- **CMS & Media Pipeline (`server/`):** Admin-authenticated project, gallery, team, and testimonial management with automatic server-side image resizing and WebP conversion.
- **Lead Intake & Security:** Rate-limited, CAPTCHA-protected quote/contact API with database storage and email notifications (replacing client-side EmailJS).
- **SEO & Hosting:** Dynamic `sitemap.xml` / `robots.txt`, OpenGraph + `LocalBusiness` structured data, Nginx reverse proxy, and native `systemd` deployment on Contabo VPS.

---

## Current Repository Structure

```text
khitameraat/
├── client/                               # Vite 8 + React 19 + TypeScript + Tailwind CSS v4
│   ├── src/                              # 3D Three.js hero, public pages, Admin CMS & SSR pre-render
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts                    # Dev proxy for /api and /uploads -> :8080
├── infra/                                # Nginx, systemd service, deploy/backup scripts & VPS guide
├── server/
│   ├── src/main/java/.../                 # Hardened Auth, RBAC & Access Profile API (/api/v1/*)
│   ├── src/main/resources/
│   │   ├── application.yml                # Base config (ddl-auto: validate, profiles: dev|prod)
│   │   ├── application-dev.yml            # Local MySQL dev overrides
│   │   ├── application-prod.yml           # Env-only production config
│   │   └── db/migration/                  # Flyway V1 + V2 schema & permission seeds
│   ├── .env.example                       # Environment variable template
│   ├── khitameraat.postman_collection.json
│   └── pom.xml                            # Spring Boot 3.5.6, Java 25, Validation, Flyway, H2 tests
├── .gitignore
├── PLAN.md
└── README.md
```

---

## Running Locally

### Frontend (`client/`)

- Requires **Node 22+**.

```powershell
cd client
npm install
npm run dev                 # Starts Vite on http://localhost:5173 (proxies /api to :8080)
npm run build               # Typechecks, builds dist/, and pre-renders public routes
```

### Backend (`server/`)

- Requires **JDK 25** (ensure `JAVA_HOME` points to JDK 25) and **MySQL 8** for runtime (`dev` profile defaults to `jdbc:mysql://localhost:3306/khitameraat` and auto-creates the schema).
- For production (`SPRING_PROFILES_ACTIVE=prod`), provide `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (>= 32 chars), and `CORS_ALLOWED_ORIGINS` (see `server/.env.example`).

```powershell
cd server
.\mvnw.cmd test             # Runs full H2/Flyway integration test suite (no external DB needed)
.\mvnw.cmd spring-boot:run  # Starts API on http://localhost:8080/api/v1/*
```
