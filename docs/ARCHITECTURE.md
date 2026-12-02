# Momentum architecture
## Selected shape
One Angular SPA under apps/web and one ASP.NET Core API under apps/api, with EF Core and SQL Server. This modular monolith keeps deployment and transactions simple. No event bus or global state dependency.

The shell owns navigation and appearance. The workspace feature supplies the initial dashboard/calendar/journal surface. core/models.ts contains pure calendar rules; core/store.ts owns HTTP operations and signals. Split primary modules into separate lazy feature routes as they are implemented; do not expand the workspace component into a permanent all-module component.

## Persistence contract
GET /api/days/{year} returns recorded days for 1900–2200.
PUT /api/days/{date} accepts rest, module, eight reflection strings, version and IANA timezone. Each field is limited to 10,000 characters. One record exists per date in this single-owner development database. Version is an EF concurrency token. A stale update returns 409. Future reflections are rejected using server time converted to the supplied timezone. Future rest planning is allowed.

Local date strings remain date-only values. Calendar activity derives from nonblank saved reflection, with one contribution per day. Rest is independent. No fabricated events are seeded. Module attribution currently applies to the whole entry; independently editable module sections are a follow-up schema change.

## Development boundary
The backend refuses non-Development startup, binds to loopback, checks remote address and Host, requires a custom header for writes, enables no CORS policy, and sets no-store. Angular proxies API requests. These are local-development protections, not a substitute for authentication. Anyone with access to this machine can access this development workspace.

Before private release implement ASP.NET Core Identity with secure same-origin cookie sessions, owner-scoped queries, CSRF defenses, recovery and session revocation. Hosting is unselected. Do not deploy this milestone.

EnsureCreated is development bootstrap only. Introduce reviewed EF migrations before schema evolution; preserve existing local records through an explicit migration path. API failures retain the frontend draft and never report Saved.

## Deferred platform capabilities
Autosave, journal deletion/search, configurable timezone/week start, multiple module reflection sections, authentication, PWA, data export/deletion and backup restoration remain open. Chart.js will be introduced when the reporting feature has real metrics to visualize.

