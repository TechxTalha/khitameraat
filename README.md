# KHI Tameraat (PVT) LTD — Web Platform

Full-stack web platform, CMS, and SEO-optimized showcase for **khitameraat.com** (**KHI Tameraat (PVT) LTD** — architecture, structural engineering, residential/commercial construction, and renovation across Punjab, Pakistan), hosted on a **Contabo VPS** with **Nginx + systemd**.

See [PLAN.md](./PLAN.md) for the initial architecture audit and roadmap, and [infra/README.md](./infra/README.md) for Contabo VPS provisioning and post-deploy verification.

---

## Core Capabilities

- **Modernized Interactive Frontend (`client/`):**
  - Built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **React Router v7**, **Three.js** (`ArchitecturalBuildStage`), and **GSAP** (`ScrollTrigger`, interactive 3D cursor-tracking `CompanyCharterStage`).
  - Public routes: `/`, `/services`, `/projects`, `/projects/:slug`, `/about` (`/team` redirects cleanly to `/about`), `/testimonials` (with verified Google Reviews monograph), `/consultation` (Punjab city + `+92` WhatsApp callback flow), `/contact` (email query/collaboration form), plus a scroll-triggered Free Consultation popup, floating WhatsApp desk widget, and standalone AI Engineering Advisor drawer.
  - Optimized static `.webp` photography in `client/public/images/` and `prefers-reduced-motion` accessibility support across 3D/GSAP modules.
- **Spring Boot CMS API & Media Pipeline (`server/`):**
  - **Java 25 LTS** + **Spring Boot 3.5.6** + **MySQL 8** + **Flyway (`V1`–`V13`)** (`ddl-auto: validate`), with JWT authentication and RBAC authorization under `/api/v1/*`.
  - Automatic server-side image validation, proportional resizing (`1600px` full / `600px` thumb), and **WebP conversion** (`scrimage-webp`) serving `/uploads/**`.
  - Dedicated CMS & CRM workflows for **Projects & Galleries**, **Team Members & Roles** (with optional LinkedIn URLs), **Testimonials**, **Partner Brands**, **Consultation & Contact Leads** (per-IP rate limiting, optional Cloudflare Turnstile verification, async SMTP email notifications, verification comments, and CSV export), **Traffic & CTA Event Analytics**, and **AI Engineering Advisor** (`gpt-4o-mini` configurable training notes, action cards, and chat logs).
  - Bundled `LiveSiteSeeder` (`SEED_ENABLED=true`) populates initial projects, team, testimonials, and AI advisor settings automatically on an empty database.
- **Technical SEO & SSR Pre-Rendering:**
  - Build-time static pre-rendering (`entry-prerender.tsx` + `scripts/prerender.mjs`) generates route-specific `<title>`, `<meta name="description">`, OpenGraph (`en_PK`), Twitter Card tags, `robots` directives (`noindex, nofollow` on `/404` and `/admin`), and Schema.org JSON-LD (`HomeAndConstructionBusiness` / `GeneralContractor`, `WebSite`, `Service`, `CollectionPage`, `AboutPage`, `Review`, `ContactPage`, `BreadcrumbList`).
  - Hydrates public API datasets (`projects`, `team`, `testimonials`, `partner brands`, `ai/config`) directly into static HTML via `__KHI_SSR_DATA__` during `npm run build` whenever a local/configured backend responds (falling back gracefully in stateless CI builds).
  - Spring Boot `SeoController` and `ProjectSeoHtmlService` serve live `/sitemap.xml`, `/robots.txt`, and server-rendered `/projects/{slug}` pages (`CreativeWork` + `BreadcrumbList` JSON-LD, dynamic OG image, and semantic fallback markup, or HTTP `404` with `X-Robots-Tag: noindex, nofollow` for draft/missing slugs).
- **Production Operations (`infra/` & CI/CD):**
  - Nginx site config (`infra/nginx/khitameraat.conf`) handles apex-to-`www` & `/team`-to-`/about` `301` redirects, proxies `/api/`, `/sitemap.xml`, `/robots.txt`, and `/projects/{slug}` to `:8080`, serves cached `/uploads/**` and pre-rendered HTML with real `404.html` error handling, and marks `/admin` non-indexable.
  - Native Linux `systemd` service (`infra/systemd/khitameraat-server.service`), `deploy.sh` / `backup.sh` scripts, and GitHub Actions workflow (`.github/workflows/deploy.yml`).

---

## Repository Structure

```text
khitameraat/
├── .github/workflows/
│   └── deploy.yml                        # Manual CI verify & SSH deploy workflow
├── client/                               # Vite 8 + React 19 + TypeScript + Tailwind CSS v4
│   ├── public/images/                    # Compressed static WebP architecture/site imagery
│   ├── scripts/prerender.mjs             # Static route pre-render & live SSR API hydrator
│   ├── src/
│   │   ├── components/                   # Architectural UI, 3D Hero, Charter, Widgets & /admin views
│   │   ├── data/                         # Verified Google Business Reviews dataset
│   │   ├── lib/                          # API clients, SEO helpers, SSR store, Turnstile & GSAP hooks
│   │   └── pages/                        # Public routes & lazy-loaded AdminPortalPage
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts                    # Dev proxy for /api and /uploads -> backend target
├── infra/                                # Nginx config, systemd unit, deploy/backup scripts & runbook
├── server/
│   ├── src/main/java/com/muhaimintech/boilerplate/
│   │   ├── ai/                           # OpenAI Engineering Advisor & training/analytics APIs
│   │   ├── analytics/                    # Site page-view & conversion event tracking
│   │   ├── content/                      # Team, roles, testimonials & partner brands
│   │   ├── leads/                        # Consultation/contact leads, Turnstile, rate limiting & SMTP alerts
│   │   ├── media/                        # Image upload, resize & Scrimage WebP conversion
│   │   ├── portfolio/                    # Projects, slugs & gallery management
│   │   ├── security/                     # JWT auth & endpoint permissions
│   │   ├── seed/                         # Initial LiveSiteSeeder
│   │   ├── seo/                          # sitemap.xml, robots.txt & dynamic /projects/{slug} HTML
│   │   └── userManagement/               # Admin users, roles, permissions & access profiles
│   ├── src/main/resources/
│   │   ├── application.yml               # Base Spring config (ddl-auto: validate, profiles: dev|prod)
│   │   ├── application-dev.yml           # Local MySQL dev overrides (gitignored credentials stay local)
│   │   ├── application-prod.yml          # Env-only production configuration
│   │   └── db/migration/                 # Flyway V1–V13 migrations
│   ├── .env.example
│   ├── khitameraat.postman_collection.json
│   └── pom.xml                           # Spring Boot 3.5.6, Java 25, Scrimage WebP, Flyway, H2 tests
├── PLAN.md
└── README.md
```

---

## Running Locally

### Backend (`server/`)

- Requires **JDK 25** (`JAVA_HOME` pointing to JDK 25) and **MySQL 8** for local runtime.

```powershell
cd server
.\mvnw.cmd test             # Runs full H2/Flyway integration suite (23 tests, no external DB needed)
.\mvnw.cmd spring-boot:run  # Starts API on http://localhost:8080 (override via $env:PORT="8081")
```

### Frontend (`client/`)

- Requires **Node 22+**.

```powershell
cd client
npm install
npm run dev                 # Starts Vite on http://localhost:5173 (proxies /api & /uploads; override target via VITE_API_PROXY_TARGET)
npm run lint                # Runs oxlint across TypeScript/TSX sources
npm run build               # Typechecks, builds dist/, SSR pre-renders 8 static routes, and hydrates live data if local backend is up
```

---

## Production Deployment & Configuration

- Copy / populate secrets cleanly using [server/.env.example](./server/.env.example) and [client/.env.example](./client/.env.example), or configure Repository/Environment GitHub Secrets listed in [infra/README.md](./infra/README.md) (`VPS_*`, `DB_*`, `JWT_SECRET`, `SITE_BASE_URL`, `CORS_ALLOWED_ORIGINS`, `MAIL_*`/`SMTP_*`, `OPENAI_API_KEY`, and `TURNSTILE_*`).
- Follow [infra/README.md](./infra/README.md) for Contabo VPS initial setup, Certbot TLS/HSTS activation, and post-deploy SEO/Search Console verification. On first production boot, sign in at `/admin` and rotate default seeded passwords immediately.
