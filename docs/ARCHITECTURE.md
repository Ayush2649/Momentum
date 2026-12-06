# Momentum architecture
## Hosted architecture approved 5 December 2026
The owner approved replacing the hosted .NET/SQL Server backend with Vercel and Supabase. Angular remains the UI. A small same-origin TypeScript Vercel function adapts the existing API contract to Supabase Auth/PostgreSQL. Supabase SSR manages HttpOnly session cookies; no auth tokens or journal data are stored in browser localStorage. CSRF and origin checks protect mutations. Database row-level security and atomic save functions enforce ownership, validation and optimistic concurrency independently of the UI. No service-role key is used for normal application requests.

The existing ASP.NET Core/LocalDB implementation below is retained as a legacy local path and migration source, not deployed to Vercel. Existing accounts/entries are not automatically transferred. Hosting requires a Supabase migration, auth URL configuration and server environment variables; a successful build alone does not verify a hosted database or recovery policy.

## Selected shape
One Angular SPA under apps/web and one ASP.NET Core API under apps/api, with EF Core and SQL Server. This modular monolith keeps deployment and transactions simple. No event bus or global state dependency.

The shell owns navigation and appearance. The workspace feature supplies the initial dashboard/calendar/journal surface. core/models.ts contains pure calendar rules; core/store.ts owns HTTP operations and signals. Split primary modules into separate lazy feature routes as they are implemented; do not expand the workspace component into a permanent all-module component.

## Persistence contract
GET /api/days/{year} returns recorded days for 1900–2200.
PUT /api/days/{date} accepts rest, module, eight reflection strings, version and IANA timezone. Each field is limited to 10,000 characters. One record exists per owner/date, keyed by (OwnerId, Date) and linked to ASP.NET Core Identity. Both endpoints require authentication; all queries and writes derive OwnerId from the verified session, never client input. Version is an EF concurrency token. A stale update returns 409. Future reflections are rejected using server time converted to the supplied timezone. Future rest planning is allowed.

Local date strings remain date-only values. Calendar activity derives from nonblank saved reflection, with one contribution per day. Rest is independent. No fabricated events are seeded. Module attribution currently applies to the whole entry; independently editable module sections are a follow-up schema change.

## Development boundary
The backend refuses non-Development startup, binds to loopback, checks remote address and Host, enables no CORS policy, and sets no-store. Angular proxies API requests. ASP.NET Core Identity handles HttpOnly same-origin cookies, password hashing, lockout and session revocation. Anti-forgery tokens protect all mutations, including sign-in. Account creation uses the in-app signup form and a CSRF/rate-limited Identity registration endpoint. Recovery remains a local operator command; email verification/recovery is not yet configured. See SECURITY_AND_RECOVERY.md for the exact boundary and hosting gates.

Hosting is unselected. Local Windows DPAPI protects persistent Data Protection keys used for cookies and encrypted backup envelopes. Hosted deployment needs managed persistent key storage, HTTPS, secrets and independently recoverable off-device backups. Do not deploy this milestone.

Reviewed EF migrations replace EnsureCreated. Startup refuses pending migrations; an explicit admin command backs up before applying them. The first migration renames old unowned Days to LegacyDays; explicit account assignment is transactional and backed up. SQL checksum backups are encrypted outside the repository. Restore only targets a new MomentumRestore_ database and runs DBCC CHECKDB. API failures retain the frontend draft and never report Saved.

## Deferred platform capabilities
Autosave, journal deletion/search, configurable timezone/week start, multiple module reflection sections, PWA, data export/deletion and off-device disaster recovery remain open. Chart.js will be introduced when the reporting feature has real metrics to visualize. The supplied Stitch foundation board is implemented as a shared visual system in ascent.css with local fonts and decorative assets. Detailed per-screen Stitch designs can refine the existing layouts.

## Journal presentation
The writing-first editor presents reflection slot zero as freewriting and the remaining seven slots as optional prompts, without altering the persisted contract or deleting historical plans. AutoGrow reacts to rendered value changes, input and viewport resizing. Header and save controls occupy separate grid rows outside the scrolling editor body. Explicit saves retain concurrency and unsaved-draft protection.
2026-12-06: Added standalone insights/chart components using Chart.js. Saved-entry charts describe recording activity, not achievement. YouTube uses the official Google OAuth library, read-only scopes, PKCE/state bound to the app owner and encrypted connection storage with RLS; see YOUTUBE_SETUP.md. The integration stays unavailable until Google credentials, encryption key and the new migration are configured. Revenue and publishing are outside this increment.

## Three channel workspaces and stable identity
The typed registry in shared/channels.ts supplies Angular labels/routes and hosted API validation. Bit by Bit, Teleorithm and TeleoTales share one analytics component but have separate owner/slot connections. Teleorithm keeps persisted ID teliorhythm for AES-GCM binding and historical entries; /teleorithm is canonical and /teliorhythm redirects. Migration 202612060002_teleotales.sql expands constraints/save validation without rewriting rows or changing ownership policies. Mobile primary navigation uses route names so added channels cannot shift Journal/Goals.
