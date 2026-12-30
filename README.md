# Youth Opportunities Hub — DYEOTHS

**District Youth Employment, Opportunities & Talent Management System**  
Configured for **Murambi Youth Opportunity Network (MYON)** across **Musanze District, Rwanda**, with a multi-sector, multi-district governance architecture and full Progressive Web App (PWA) support.

---

## Included Modules

- **Public Website**: Animated responsive landing page with live KPI counters, real admin-managed sliding Ads Banner, About, Opportunities (search + multi-filter + dropdown for Training & Mentorship), Opportunity Details & Application flow, Live CV Builder (4 templates + PDF export), Trainings, Mentorship, Entrepreneurship, Request Employees, Become a Partner, Advertise With Us, and Contact.
- **PWA Support**: Installable web app with custom MYON app icons, Web App Manifest, offline indicator, and network-first service worker navigation caching so updates propagate immediately after deploys.
- **Authentication & RBAC**: Public Member registration (`MEMBER` role enforced server-side), standard email/password Login, Password Reset request, First-Run District Super Admin setup, scrypt password hashing, HMAC-signed Bearer access tokens in memory, HttpOnly rotating refresh cookies, CSRF origin checks, rate limiting, and audit logs.
- **Member Portal (`/member`)**: Profile completion tracking, 10-step Split-Screen CV Builder (Save, Edit, Duplicate, Delete, PDF Export), Cover Letter Studio (linked to saved CV facts + PDF Export), My Applications timeline & withdraw, Training enrollments, Mentorship requests/sessions, Notifications, and Account Settings.
- **Sector Administrator Portal (`/sector-admin`)**: Scoped to assigned sectors & granted permissions — Member verification/suspension, Opportunities CRUD, Applications review pipeline, Employer Requests review, Trainings, Mentorship approvals, Announcements, Reports & Exports.
- **District Super Admin Control Panel (`/district-admin`)**: Full analytics dashboard (Recharts), Sector Management, Sector Administrator accounts with multi-sector assignments & granular permissions matrix, Employer/Partnership/Advertisement request approval workflows, Live Advertisements Banner CRUD, Partners, Trainings, Mentorship, Announcements, Website CMS, Audit Logs, and CSV/PDF report exports.

---

## Demo Login Credentials (All Roles)

When `DEMO_MODE` is enabled (default `"true"`), the following demo accounts are automatically initialized with `scrypt`-hashed passwords and are also accessible via the **Demo Login Credentials** panel on `/login` (with one-click **Enter**, **Fill**, and **Copy** controls):

| Role | Account Name | Scope | Email | Default Password | Dashboard Route |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **District Super Admin** | Dr. Alice Mukarugwiza (Demo) | Musanze District | `demo.admin@dyeoths.rw` | `Admin@Demo2026!` | `/district-admin` |
| **Sector Admin** | Jean Baptiste Habimana | Murambi Sector | `murambi.admin@dyeoths.rw` | `Sector@Demo2026!` | `/sector-admin` |
| **Sector Admin** | Claudine Uwimana | Muhoza Sector | `muhoza.admin@dyeoths.rw` | `Sector@Demo2026!` | `/sector-admin` |
| **Youth Member** | Uwingabire Emmanuel | Murambi Sector | `emmanuel.u@example.rw` | `Member@Demo2026!` | `/member` |
| **Youth Member** | Nyirahabimana Solange | Muhoza Sector | `solange.n@example.rw` | `Member@Demo2026!` | `/member` |

> **Security Note**: To disable demo sign-in and hide demo credentials on `/login` in live production, set `DEMO_MODE="false"`. You can also override the default demo passwords using `DEMO_ADMIN_PASSWORD`, `DEMO_SECTOR_PASSWORD`, and `DEMO_MEMBER_PASSWORD`.  
> The primary non-demo super admin account (`admin@dyeoths.rw`) is never overwritten by demo credentials and is configured via `ADMIN_SETUP_PASSWORD` or the first-run **Admin Setup** tab on `/login`.

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

The Express API and Vite dev server start together on `http://localhost:3000`.

### Scripts

- `npm run dev` — Starts Express API + Vite dev server on port `3000`.
- `npm run build` — Builds the React frontend (`dist/`) and bundles the Express server (`dist-server/server.js`).
- `npm start` — Starts the production Node server (`dist-server/server.js`).
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`).
- `npm run clean` — Removes build output (`dist/`, `dist-server/`).

---

## Deployment

### Deploy on Vercel

This repository includes a pre-configured `vercel.json` and serverless API handler (`api/index.ts`):

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in **Vercel** — Vercel automatically detects `vercel.json`:
   - **Framework**: Vite
   - **Install Command**: `npm install --include=dev`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **API Rewrite**: `/api/*` → `/api/index.ts` (Express serverless function)
   - **SPA Refresh Fallback**: All client routes rewrite to `/index.html`
   - **PWA Headers**: `/sw.js` and `/manifest.webmanifest` are served with `no-cache` headers so updates apply immediately.
3. Configure **Environment Variables** in Vercel Project Settings:
   - `JWT_SECRET` — Strong random string (e.g. `openssl rand -hex 32`)
   - `DEMO_MODE` — `"true"` (to keep demo accounts enabled) or `"false"` (production lockdown)
   - `ADMIN_SETUP_PASSWORD` — *(optional)* Password for `admin@dyeoths.rw`
   - `DEMO_ADMIN_PASSWORD`, `DEMO_SECTOR_PASSWORD`, `DEMO_MEMBER_PASSWORD` — *(optional)* Custom demo passwords
4. Deploy!

> **Storage Note on Vercel**: Because serverless filesystems are read-only outside `/tmp`, Vercel loads the initial snapshot from `server/data/dyeoths_db.json` and persists runtime changes to `/tmp/dyeoths_db.json` (ephemeral across cold starts). For permanent multi-instance persistence on Vercel, connect an external database (such as MongoDB Atlas via `MONGODB_URI` or PostgreSQL).

### Deploy on Render

This repository also includes `render.yaml` for one-click Blueprint deployment on Render:

1. Connect the repository in **Render** and select **Blueprint** (`render.yaml`).
2. Render automatically runs:
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`
   - **Health Check**: `/api/v1/health`
3. Render automatically generates `JWT_SECRET` and sets `NODE_ENV=production` and `DEMO_MODE=true`.

---

## Environment Variables

See `.env.example` for the full list:

| Variable | Purpose |
| :--- | :--- |
| `JWT_SECRET` | Secret used to sign short-lived Bearer access tokens (recommended in production). |
| `DEMO_MODE` | Set to `"false"` to disable demo sign-in and hide demo credentials on `/login`. |
| `DEMO_ADMIN_PASSWORD` | Optional override for `demo.admin@dyeoths.rw`. |
| `DEMO_SECTOR_PASSWORD` | Optional override for sector admin demo accounts. |
| `DEMO_MEMBER_PASSWORD` | Optional override for youth member demo accounts. |
| `ADMIN_SETUP_PASSWORD` | Optional initial password for primary District Super Admin (`admin@dyeoths.rw`). |
| `APP_URL` | Optional extra allowed CORS origin. |
| `RENDER_EXTERNAL_URL` | Automatically provided by Render for CORS allowlisting. |
| `MONGODB_URI` | Optional connection string for external MongoDB migration. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional transactional email settings. |
