# KHI Tameraat Platform — Audit & Implementation Plan

## 1. Project Goals

Rebuild and modernize **khitameraat.com** (KHI Tameraat (PVT) LTD — residential/commercial construction, renovation, and architectural design in Rawalpindi/Islamabad) from its current static client-side React SPA into a full-stack platform hosted on a **Contabo VPS**:

1. **Modernized 3D & Animated Frontend (`client/`):** Vite + React + TypeScript + Three.js / GSAP with architectural 3D visuals, smooth scroll choreography, mobile-safe GPU performance, accessibility compliance, and proper contrast/copy fixes.
2. **Backend CMS & Media Pipeline (`server/`):** Evolve the Spring Boot backend so authorized admins can upload and manage **Projects & Galleries**, **Team Members**, **Testimonials**, and **Contact/Quote Leads** — with automatic server-side **image resizing and WebP conversion** (eliminating the current site's ~78.6 MB media bloat).
3. **Lead Capture & Security:** Replace exposed client-side EmailJS with a rate-limited, Turnstile/CAPTCHA-protected Spring Boot API backed by DB persistence and SMTP notifications.
4. **SEO & Production Readiness:** Valid `/sitemap.xml`, `/robots.txt`, canonical redirects, OpenGraph + `LocalBusiness` JSON-LD metadata, proper `404` handling, security headers, and native systemd + Nginx deployment on Contabo VPS.

---

## 2. Current Repository Drawbacks (Audit)

The current repository (`c088ed1 Initial commit`) contains only the initial Spring Boot RBAC + Access Profile boilerplate in `server/`. Key drawbacks identified before building domain features:

### 2.1 Critical Security & Authorization Gaps
- **Missing endpoint/method authorization:** `SecurityConfig` only enforces `.anyRequest().authenticated()` after `/api/auth/**`. None of `UserController`, `RoleController`, `PermissionController`, or `AccessProfileController` uses `@PreAuthorize` or role restrictions (`UserController` imports `@PreAuthorize` unused). Any authenticated regular user can create, edit, or delete users, roles, permissions, and access profiles—or escalate `userType` to `ADMIN` / `SUPER_ADMIN`.
- **Hardcoded secrets and default credentials:** `server/src/main/resources/application.yml` commits plaintext DB credentials (`root`/`root`), a static `jwt.secret`, and `server.error.include-message: always`. `V1__SEED_DATABASE.sql` inserts `sadmin`, `admin`, and `user` with the same static BCrypt hash, and `Boilerplate.postman_collection.json` contains a hardcoded JWT token. There is no `dev`/`prod` profile or environment-variable configuration.
- **Unsafe `JwtAuthenticationFilter`:** `jwtUtil.extractUsername(token)` has no `try/catch` for `JwtException` (expired, malformed, or tampered tokens crash the filter chain with HTTP `500` instead of `401`, even on public routes if a stale `Authorization` header is sent) and accepts raw tokens without the `Bearer ` prefix.
- **No CORS configuration:** `SecurityConfig` omits CORS rules, which will block browser calls from a separate Vite origin during development or split-origin deployment.
- **Broken soft-delete & account-status enforcement:** `User` defines `is_deleted`, yet `UserService.deleteUser` performs a hard `deleteById`, while `CustomUserDetailsService` never checks `isDeleted()`, hardcodes all account flags to `true`, and returns `Collections.emptyList()` authorities.
- **String-based admin bypass:** `CustomPermissionEvaluator` bypasses RBAC/Access checks using a free-form `user.getUserType()` string (`ADMIN` / `SUPER_ADMIN`) and performs an extra `userRepository.findByUsername` query on every `@PreAuthorize` evaluation.

### 2.2 Database, Flyway & Domain Modeling Issues
- **Schema drift risk (`ddl-auto: update` + Flyway):** `application.yml` enables `spring.jpa.hibernate.ddl-auto: update` alongside Flyway `V1__SEED_DATABASE.sql` (`CREATE TABLE IF NOT EXISTS`). Production should use `validate` with Flyway owning all schema changes.
- **Missing constraints in `V1__SEED_DATABASE.sql`:** Join tables (`users_roles`, `roles_permissions`, `user_access_profile`) lack `FOREIGN KEY` constraints; `permission.name` has no `UNIQUE` constraint; `user.email` has no DB `UNIQUE` constraint despite application-level uniqueness checks; `user` is an unquoted/reserved SQL identifier in places; `User.accesses` declares unnecessary `CascadeType.PERSIST, MERGE`.
- **Single-role restriction contradicts schema:** `UserService.createRoleBasedUser` / `updateRoleBasedUser` rejects `roleIds.size() > 1`, conflicting with the `@ManyToMany` model and documentation.

### 2.3 API Design, Validation & Code Quality Issues
- **No bean validation:** `spring-boot-starter-validation` is missing from `server/pom.xml`, and no DTO or controller uses `@Valid` / `@NotBlank` / `@Email`. `RoleController.createRole` will throw a `NullPointerException` if `permissionIds` is null, and `PermissionController.updatePermission` drops `permissionType`.
- **Missing global exception handler:** No `@RestControllerAdvice` exists. `UserController` duplicates `try/catch` blocks across endpoints, while `changePassword` throws uncaught `IllegalArgumentException` / `UsernameNotFoundException`, and other controllers return inconsistent plain strings or empty error bodies.
- **Inconsistent routes & branding:** `server.servlet.context-path` is `/boilerplate`; auth sits under `/api/auth/login` while other controllers omit `/api` (`/users`, `/roles`, `/permissions`, `/access-profile`); `UserController.changePassword` maps `@RequestMapping("/users")` + `"/v1/users/password"` (`/boilerplate/users/v1/users/password`).
- **Entity leakage & missing pagination:** Controllers expose JPA entities (`User`, `Role`, `Permission`, `AccessProfile`) directly as request/response payloads without response DTOs or `Pageable` pagination.
- **Incomplete auth lifecycle:** Only `/api/auth/login` exists (no `GET /api/auth/me`, refresh token, or logout/revocation), and `AuthController` returns the error string inside `AuthResponseDto.token` on `401`.
- **Inconsistent layering & DI:** `RoleController`, `PermissionController`, and `AccessProfileController` call repositories directly without a `@Service` layer or `@Transactional` boundaries, and field `@Autowired` injection is mixed with constructor injection.

### 2.4 Build, Testing & Repo Hygiene Issues
- **JDK version friction:** `server/pom.xml` sets `<java.version>25</java.version>`, while environments with `JAVA_HOME` set to JDK 17 fail `.\mvnw.cmd test-compile` (`release version 25 not supported`). Running Maven on JDK 25 compiles cleanly but emits `sun.misc.Unsafe` warnings from Guice.
- **No runnable test suite:** Only `BoilerplateApplicationTests.contextLoads()` exists, and it depends on a live MySQL instance on `localhost:3306/boilerplate` (no H2/Testcontainers test profile).
- **Duplicate/stale boilerplate files:** `Boilerplate.postman_collection.json` is duplicated identically at the repo root and inside `server/`; no root `.gitignore` exists; no `docker-compose.yml` exists for local DB startup; root `README.md` references wrong/stale filenames (`application.properties`, `boilerplate_db`, `mvn clean install`).
- **Missing KHI Tameraat capabilities:** No `client/` frontend, no Project/Gallery/Team/Testimonial/Lead domain modules, no media compression/WebP pipeline, and no SEO or VPS deployment setup.

---

## 3. Target Monorepo Structure

```text
khitameraat/
├── client/                  # Vite + React + TypeScript + Three.js/GSAP + Admin UI
├── server/                  # Spring Boot REST API, Security, Media/WebP pipeline, Flyway
├── infra/                   # Nginx site config, systemd service unit & Contabo VPS scripts
├── PLAN.md
└── README.md
```

---

## 4. Implementation Roadmap

### Phase 0 — Repo Hygiene & Toolchain Baseline *(Completed)*
1. Aligned `server/pom.xml` metadata (`khitameraat-server`), added `spring-boot-starter-validation` and `h2` (`test` scope) while keeping Java 25 LTS.
2. Added root `.gitignore` (Java/Maven, Node/Vite `dist/`, `.env*`, uploads, IDE files) and `server/.env.example`.
3. Removed duplicate root `Boilerplate.postman_collection.json` and replaced the legacy collection with `server/khitameraat.postman_collection.json` (no hardcoded tokens/credentials).
4. Split Spring configuration into `application.yml` (base, `ddl-auto: validate`, `open-in-view: false`, `error.include-message: never`), `application-dev.yml`, `application-prod.yml` (env-only secrets), and `src/test/resources/application-test.yml`.

### Phase 1 — Harden Backend Core (`server/`) *(Completed)*
1. **Security & Auth:**
   - Enforced `@PreAuthorize("hasPermission('RBAC', ...)")` on every user, role, permission, and access-profile endpoint.
   - Hardened `JwtAuthenticationFilter` (strict `Bearer ` header, catches `JwtException` -> clean `401`), validated JWT secret length in `JwtUtil`, and configured `CorsConfigurationSource` + security headers + JSON `401`/`403` handlers in `SecurityConfig`.
   - Enforced `isDeleted` checks + soft delete in `UserService` and `CustomUserDetailsService`, added `UserType` enum with privilege-escalation & self-delete guards, and added `GET /api/v1/auth/me` + `PUT /api/v1/auth/password`.
2. **Validation, Error Handling & Clean Architecture:**
   - Added `@Valid` request/response DTOs (`PagedResponse`, `UserResponseDto`, `RoleResponseDto`, `PermissionResponseDto`, `AccessProfileResponseDto`, etc.) and `GlobalExceptionHandler` (`@RestControllerAdvice`).
   - Standardized routes under `/api/v1/...` (removed `/boilerplate` context path), added `RoleService`, `PermissionService`, and `AccessProfileService`, removed the single-role limit, and fixed `PermissionService` updating `permissionType`.
3. **Database & Tests:**
   - Added Flyway `V2__harden_schema_and_constraints.sql` (unique `user.email` and `permission.name`, foreign keys with `ON DELETE CASCADE`, `is_deleted` boolean alignment, and core RBAC permission seeds).
   - Added `SecurityAndUserManagementIntegrationTest` running with H2 (`MODE=MySQL`) and `@ActiveProfiles("test")`.

*(Remaining in Phase 0/1 ops: optional package rename from `com.muhaimintech.boilerplate` if desired.)*

### Phase 2 — KHI Tameraat Domain APIs & Media Pipeline (`server/`) *(Completed)*
1. **Media Upload & WebP Pipeline:**
   - Added `MediaAsset`, `MediaService`, `MediaStorageConfig`, and `/api/v1/admin/media` (`GET`, multipart `POST`, `DELETE`).
   - Validates MIME & image bounds, resizes proportionally (`1600px` full + `600px` thumb), converts to **WebP** (`scrimage-webp`), saves to the **Contabo VPS volume** (`app.media.upload-dir`), blocks deletion of referenced media (`409`), and serves `/uploads/**` publicly with 1-year cache headers.
2. **Portfolio & Content Modules:**
   - **Projects (`Project` + `ProjectImage`):** Public `GET /api/v1/projects` (filtering by `category`, `status`, `featured`, `q`) and `GET /api/v1/projects/{slug}`, plus admin `/api/v1/admin/projects` (CRUD, publish toggle, gallery reordering).
   - **Team Members & Testimonials:** Public `GET /api/v1/team` and `GET /api/v1/testimonials`, plus admin CRUD under `/api/v1/admin/team` and `/api/v1/admin/testimonials`.
3. **Contact & Quote Leads:**
   - Added `POST /api/v1/leads` with per-IP `LeadRateLimiter` (`429`), configurable Cloudflare `TurnstileVerifier`, DB persistence (`lead_inquiry`), and async `LeadNotificationService` (`JavaMailSender`), plus admin triage under `/api/v1/admin/leads`.
4. **SEO Support:**
   - Added `GET /sitemap.xml` (static public routes + published project slugs) and `GET /robots.txt`, verified alongside Flyway `V3__khitameraat_domain_tables.sql` in `Phase2DomainIntegrationTest`.

### Phase 3 — Modernized Vite + Three.js Frontend (`client/`)
1. **Foundation & Design System *(Completed)*:**
   - Scaffolded `client/` with **Vite 8 + React 19 + TypeScript + Tailwind CSS v4** (`@tailwindcss/vite`), React Router v7 routes (`/`, `/services`, `/projects`, `/projects/:slug`, `/team`, `/testimonials`, `/contact`, `/admin`, `*` 404), high-contrast brand theme tokens (`#0b1b17`–`#1f4037` / `#99f2c8`), semantic `<button>` mobile navigation, `prefers-reduced-motion` support, and `/api` + `/uploads` dev proxy.
2. **3D & Motion Experience *(Completed)*:**
   - Lazy-loaded **Three.js** procedural architectural model (`HeroArchitectureCanvas`) with `Solid`, `Blueprint`, and `Exploded` interactive views, pointer drag/orbit, `IntersectionObserver` pausing, WebGL/reduced-motion fallback, and **GSAP** + `ScrollTrigger` scroll choreography (`useGsapReveal`).
3. **Public Pages *(Completed)*:**
   - Implemented `/` (`HomePage`), `/services` (`ServicesPage`), `/projects` (`ProjectsPage` with category/status/search filters and pagination), `/projects/:slug` (`ProjectDetailPage` with keyboard-accessible WebP Lightbox), `/team` (`TeamPage`), `/testimonials` (`TestimonialsPage` with pauseable featured slider), `/contact` (`ContactPage` wired to `POST /api/v1/leads` + Turnstile + map), `WhatsAppWidget`, `PageMeta`, and `LocalBusiness` JSON-LD.
4. **Admin Portal (`/admin`) & Build-Time Pre-rendering *(Completed)*:**
   - Implemented lazy-loaded `/admin` CMS portal (`AdminPortalPage`) with JWT auth (`AdminLoginView`, password change modal), multi-image drag-and-drop WebP uploader (`MediaUploadZone` + `MediaPickerModal`), `ProjectsManager` (CRUD, publish toggle, gallery reordering, cover selection), `MediaManager`, `TeamManager`, `TestimonialsManager`, and `LeadsManager`.
   - Implemented zero-headless-browser static build-time pre-rendering (`src/entry-prerender.tsx` + `scripts/prerender.mjs`) producing pre-rendered HTML, route-specific `<title>`/OpenGraph/canonical tags, and `data-prerendered-route` safe hydration across `/`, `/services`, `/projects`, `/team`, `/testimonials`, `/contact`, and `/404`.

### Phase 4 — Contabo VPS Deployment & Operations (Native Linux / Systemd)
1. Provision **Java 25 LTS** + **MySQL 8** natively on the Contabo Ubuntu/Debian VPS and run the Spring Boot `khitameraat-server` JAR as a hardened `systemd` service reading `/etc/khitameraat/server.env`.
2. Deploy pre-rendered `client/dist/` static assets directly to `/var/www/khitameraat/` and store WebP media on `/var/lib/khitameraat/uploads/`.
3. Configure **Nginx** reverse proxy (HTTP/2+, Brotli/Gzip, security headers: `HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), canonical `www` redirect, `/uploads/` long-lived static caching, `/api/` + `/sitemap.xml` + `/robots.txt` proxy to Spring Boot, and static pre-rendered route fallback (`try_files $uri $uri/ /index.html`).
4. Place **Cloudflare** (Free DNS/Proxy) in front of Contabo for global/Pakistan-region edge caching and DDoS mitigation.
5. Harden VPS (`ufw`, SSH key-only auth, Fail2ban) and schedule automated off-server `mysqldump` + `/var/lib/khitameraat/uploads` backups.

---

## 5. Confirmed Architecture Decisions
1. **Runtime:** **Java 25 LTS** across local development and Contabo VPS.
2. **Database:** **MySQL 8** with Flyway migrations and Hibernate `ddl-auto: validate`.
3. **Media Storage:** **Contabo VPS local volume** (`/uploads/...`) served directly by Nginx with long-lived immutable cache headers.
4. **Frontend SEO:** **Static build-time prerendering** in Vite for core public routes, paired with dynamic `/sitemap.xml` and `/robots.txt` served by Spring Boot.
