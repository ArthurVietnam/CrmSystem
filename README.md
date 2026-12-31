# DniestrCRM

A multi-company CRM and POS system built with **.NET 8** on the backend and **Next.js 16** on the frontend, following **Layered Architecture** with **DDD** and **SOLID** principles.

Designed for small and medium service businesses, it covers client management, appointments, orders, services/products, cash register shifts, refunds, X/Z reports, event auditing, and monthly Excel reporting — with full **RU / RO / EN** localization.

## Features

* **Authentication & Security:** JWT auth delivered via `HttpOnly; Secure; SameSite=Lax` cookies (with `Authorization: Bearer` fallback for API clients), refresh-token rotation and server-side revocation (`POST /api/Auth/Logout`), CSRF protection (`X-Requested-With` + `Origin` check), rate limiting, and brute-force login lockout.
* **Multi-Company Isolation:** Strict per-company data isolation derived from authenticated claims, plus role-based access (`Company` owner, `Admin`, and read-only `Employee` who can create orders/appointments and operate the register).
* **Clients, Services/Products, Orders & Appointments:** Full CRUD with search, status filters, payment-status filters, Redis caching (with graceful DB fallback), and name/price snapshots on order and appointment line items.
* **Cash Register & Shifts (POS):**
  * Device-bound cash register (`X-Register-Token`, stored SHA-256 hashed).
  * 12-hour shift limit with optional opening float (excluded from revenue).
  * Required cash tendered & live change validation against drawer balance, plus persistent last-change reminder across orders.
  * Partial and full refunds (by item or amount, including from previous closed shifts) with drawer cash checks.
  * Printable X/Z shift reports and document details (`@media print`).
  * Cash-paid orders and appointments are protected from item edits and deletion.
* **Audit Trail & History:** Persistent `AuditEvents` with actor attribution, before/after diffs, and `X-Trace-Id` correlation, visible in `/company/audit`, inside order/appointment details, and in the privacy-safe admin events feed.
* **Subscription Plans:** `Free` (14-day trial), `Basic`, and `Pro` limits evaluated on every request. Expired plans block write operations while preserving read access.
* **Excel Reports:** Monthly `.xlsx` exports with gross, refunded, and net totals.
* **Email Verification:** One-time atomic code verification protecting trial bonuses from replay.
* **SEO & Localization:** Full **Russian (`ru`)**, **Romanian (`ro`)**, and **English (`en`)** UI plus dedicated SEO landing pages (`/crm-pmr`, `/dlya-salona-krasoty`, `/dlya-avtoservisa`, `/ro/crm-pridnestrovie`) with paired `RU ↔ RO` switching, SSR `<details>` FAQ markup matching `FAQPage` JSON-LD, `sitemap.xml`, and `robots.txt`.
* **Swagger / OpenAPI:** Enabled in development mode.

## Architecture

### Domain
Core entities, invariants, and state transitions:
* `Company`, `User`, `Client`, `Service`
* `Order`, `OrderService`, `Appointment`, `AppointmentService`
* `CashRegister`, `CashShift`, `CashRefund`, `CashRefundItem`
* `AuditEvent`, `RefreshToken`, `VerificationCode`

### Application
Use-case services, DTO mapping, exceptions, and authorization attributes:
* `OrderServices`, `AppointmentService`, `ClientService`, `ServiceService`, `UserService`, `CompanyService`
* `JwtService`, `PlanLimitService`, `VerificationService`, `EmailService`
* Authorization attributes: `[AuthorizeByCompany]`, `[AuthorizeByUser]`, `[AuthorizeCompanyOrAdmin]`, `[AuthorizeNoSub]`

### Infrastructure
EF Core persistence, API controllers, caching, security, and reporting:
* PostgreSQL 16 (Code First migrations applied automatically on startup).
* Redis 7 (`IDistributedCache`) with automatic fallback to PostgreSQL on cache errors.
* `AuthCookieHelper` (`HttpOnly` cookie management & CSRF helpers).
* `RateLimitingSetup` & `LoginProtectionService` (per-IP/email lockout).
* `CashShiftService`, `AuditTrailService`, `AuditEventQueryService`, `ReportService`.
* `AdminCompanyService`, `AdminVerificationTicketService`, `AdminAuditLogService`.
* `GET /health` endpoint checking database connectivity.

### Shared
Cross-layer DTOs, enums, and contracts.

### Frontend
Next.js 16 (App Router, Turbopack, `output: "standalone"`), TypeScript (strict build checks enabled), Tailwind CSS, `lucide-react`, and Radix UI primitives:
* Strict `Content-Security-Policy` headers (`default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, `frame-ancestors 'none'`, `form-action 'self'`), `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `poweredByHeader: false`.
* All API calls use `credentials: "include"` and `X-Requested-With: DniestrCRM`; no auth tokens are stored in `localStorage`.

### AdminPanel
Standalone minimal Node.js server (`AdminPanel/server.mjs`) with its own `/health` endpoint, accessible **only over Tailscale**.

## Authentication & CSRF

* **Cookies:**
  * `crm_access_token` — `HttpOnly`, `Secure` (in production), `SameSite=Lax`, `Path=/`, 30 min TTL.
  * `crm_refresh_token` — `HttpOnly`, `Secure` (in production), `SameSite=Lax`, `Path=/api/Auth`, 7 day TTL (hashed with SHA-256 in PostgreSQL and rotated on refresh).
* **Session endpoints:**
  * `POST /api/Auth/LoginByCompany` / `POST /api/Auth/LoginByUser`
  * `POST /api/Auth/CompanyRefresh` / `POST /api/Auth/UserRefresh`
  * `POST /api/Auth/Logout` (revokes refresh token in DB and clears cookies)
  * `GET /api/Auth/Session` (hydrates frontend session without decoding JWTs in JS)
* **CSRF:** Cookie-authenticated state-changing requests require the `X-Requested-With` custom header and (in production) a matching allowed `Origin`.
* **Cross-domain deployments:** When frontend and backend share the same root domain (e.g., `muntyandev.ru` and `api.muntyandev.ru`), `SameSite=Lax` works out of the box. For separate root domains, set `AuthCookie__SameSite=None` on `crm-backend`.

## Deployment (GHCR + Rolling Healthchecks)

The stack runs in Docker on a self-hosted Ubuntu Server VM (4 GB RAM) with **zero builds performed on the server**:

1. **Build job (GitHub Actions, `ubuntu-latest`):**
   * Builds and pushes `crm-backend`, `crm-frontend` (Next.js `standalone`), and `crm-admin` images to **GHCR (`ghcr.io`)** tagged with `:<sha>` and `:latest`, using BuildKit GHA caching.
   * Requires `NEXT_PUBLIC_API_URL` configured in **GitHub → Settings → Secrets and variables → Actions → Variables** (optional: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`).
2. **Deploy job (Tailscale + SSH):**
   * Pulls the new images while existing containers remain running.
   * Tags currently running images as `:rollback` (when present locally).
   * Updates services **one at a time** with `--no-deps` (`crm-backend` → `crm-frontend` → `crm-admin`), leaving `postgres` and `redis` untouched.
   * Waits up to 60s for each service's health endpoint (`/health` on backend & admin, `/` on frontend). On failure, prints recent logs and automatically rolls that service back to `:rollback`.
   * Cleans up dangling images (`docker image prune -f`).
3. **Secrets:**
   * All runtime secrets (`JWT_SECRET`, PostgreSQL credentials, SMTP credentials, `ADMIN_API_KEY`, bind IPs) stay **only** in `~/CrmBackend/.env` on the server.
   * GHCR pulls authenticate automatically using the workflow's built-in `GITHUB_TOKEN`.
4. **Public ingress & concurrency:**
   * Public traffic flows through **Cloudflare Tunnel** (no exposed inbound ports on the host).
   * Workflow concurrency (`group: deploy-main, cancel-in-progress: false`) queues pushes to `main` sequentially.

Local development continues to work with:

```bash
docker compose up -d --build
```

## Analytics (PostHog)

Product analytics, funnels, and retention tracking use **PostHog Cloud** proxied through `/ingest` on the app's own domain and gated behind a cookie consent banner.

* **Privacy defaults:** `disable_session_recording: true` (session replay is turned off), and `autocapture` is disabled inside `/company/*` and `/user/*` workspaces.
* **Build configuration:** Set `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` (default `https://eu.i.posthog.com`) in GitHub Actions Variables. If `NEXT_PUBLIC_POSTHOG_KEY` is empty, analytics stays safely disabled.

## Tailscale-Only Admin Panel

`AdminPanel/` manages company subscriptions, verification tickets, blocked companies, audit logs, and data-deletion requests **without exposing client PII** (displays company metadata and aggregate counts only). Actions are written to an append-only audit log (`/app/audit/admin-audit.jsonl`).

It is **never** exposed via Cloudflare Tunnel. Both the panel and `/api/admin/*` reject requests containing Cloudflare headers (`CF-Connecting-IP` / `CF-Ray`) and bind only to `ADMIN_BIND_IP` (default `127.0.0.1`).

Configure in `~/CrmBackend/.env`:

```env
ADMIN_BIND_IP=100.x.y.z
ADMIN_PORT=3001
ADMIN_API_KEY=generate_a_strong_random_key_at_least_24_chars
```

Open `http://100.x.y.z:3001` from a device connected to your Tailscale network.

## Technologies

* **Backend:** .NET 8, C#, ASP.NET Core, Entity Framework Core, PostgreSQL 16, Redis 7, AutoMapper, FluentValidation, BCrypt, JWT (`HttpOnly` cookies), ClosedXML, Swagger/OpenAPI
* **Frontend:** Next.js 16 (standalone), React 19, TypeScript, Tailwind CSS 4, Radix UI, `lucide-react`, PostHog
* **Ops:** Docker / Docker Compose, GitHub Actions, GHCR, Cloudflare Tunnel, Tailscale

## Project Structure

```text
Domain/           # Entities, enums, domain rules
Application/      # Services, interfaces, mapping, auth attributes
Infrastructure/   # EF Core, migrations, controllers, Redis, security
Shared/           # DTOs and shared contracts
Frontend/         # Next.js 16 web app, POS, SEO landings
AdminPanel/       # Tailscale-only admin UI server
.github/          # CI/CD workflows (GHCR build + rolling deploy)
```

## Live Site & Trial

Available at [muntyandev.ru](https://muntyandev.ru) with full Russian (`ru`), Romanian (`ro`), and English (`en`) localization.

New companies receive a **14-day (2-week) free trial** on registration. To extend access or choose `Basic` / `Pro`, contact [gera.gde.dom@list.ru](mailto:gera.gde.dom@list.ru).

## Author

**Artur Muntyan Olegovich**

Email: [gera.gde.dom@list.ru](mailto:gera.gde.dom@list.ru)
LinkedIn: [artur-muntyan-208ab4341](https://www.linkedin.com/in/artur-muntyan-208ab4341)
