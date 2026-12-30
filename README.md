# Youth Opportunities Hub — DYEOTHS

**District Youth Employment, Opportunities & Talent Management System**  
Initially configured for **Murambi Youth Opportunity Network** across **Musanze District, Rwanda**, with a multi-sector, multi-district governance architecture.

## Included Modules

- **Public Website**: Homepage, About, Opportunities (search + multi-filter + category tabs), Opportunity Details + Application flow, Live CV Builder (4 templates + PDF export), Trainings, Mentorship, Entrepreneurship, Request Employees, Become a Partner, Advertise With Us, Contact.
- **Authentication & RBAC**: Public Member registration (`MEMBER` role strictly enforced server-side), Login, Reset Password request, First-Run District Super Admin claim form (locks once configured or when `ADMIN_SETUP_PASSWORD` env var is set), scrypt password hashing, short-lived Bearer access tokens held in memory, HttpOnly refresh cookie rotation, rate limiting, and audit logs.
- **Member Portal**: Profile management with live completion score, 10-step Split-Screen CV Builder (Save, Edit, Duplicate, Delete, PDF Export), Cover Letter Studio (linked to saved CV facts, PDF Export), My Applications timeline & withdraw, Training enrollments, Mentorship requests/sessions, Notifications, Account Settings.
- **Sector Administrator Portal**: Strictly scoped to assigned sectors & granted permissions — Members verification/suspension, Opportunities CRUD, Applications review pipeline, Employer Requests review, Trainings, Mentorship approvals, Announcements, Reports & Exports.
- **District Super Admin Control Panel**: Full analytics dashboard (Recharts), Sector Management (create/edit/activate/deactivate), Sector Administrator accounts with multi-sector assignments & granular permissions matrix, Employer/Partnership/Advertisement request approval workflows (auto-convert to live Opportunity, Partner, or Advertisement), Website Management CMS, Audit Logs, CSV (Excel) & PDF report exports.

## Environment Variables

See `.env.example` for all supported variables:
- `ADMIN_SETUP_PASSWORD` (optional): Pre-configures the District Super Admin password; if omitted, the inline first-run **Admin Setup** tab appears on `/login` once until claimed.
- `MONGODB_URI` (optional): Documented for external MongoDB Atlas migration. By default the server persists atomically to `server/data/dyeoths_db.json`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` (optional): For live transactional email delivery.

## Scripts

- `npm run dev` — Starts Express API + Vite dev server on port 3000.
- `npm run build` — Builds React frontend (`dist/`) and bundles Express server (`dist-server/server.js`).
- `npm start` — Runs production server.
- `npm run lint` — Runs TypeScript check (`tsc --noEmit`).
