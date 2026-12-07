# Momentum decisions
## 2026-12-05 Vercel and Supabase migration
The owner explicitly approved changing the original backend stack to simplify deployment. Retain Angular and the existing HTTP contract; use one TypeScript Vercel API with Supabase Auth/PostgreSQL, secure server-managed cookies and database ownership policies. Preserve LocalDB and legacy .NET code without automatically uploading personal records. Use a single transactional database function for versioned journal saves. Deployment remains contingent on actual project access, applied migrations and hosted verification.


## 2026-12-05 Release verification corrections

Preserve client status codes for BadHttpRequestException when Development throws binding errors. Explicitly notify Angular change detection after asynchronous plain-property updates in journal/authentication operations. Keep public deployment disabled until the hosted infrastructure and recovery requirements are met; a source push is not a release approval. Record checks and open gates in RELEASE_CHECK.md.
## 2026-12-02 Implementation authorization
The latest user instruction authorizes implementation and reasonable technical decisions. It supersedes the PRD draft's earlier no-implementation gate. The PRD remains the product source of truth; this document records implementation scope and deviations.

## Angular baseline
Use Angular 21 instead of preferred Angular 20 because the official support table places Angular 20's support end before this development date. Node 24 and TypeScript 5.9 suit Angular 21. See https://angular.dev/reference/releases and https://v21.angular.dev/reference/versions.
Use installed .NET 10 with EF Core SQL Server 10.0.15. See https://dotnet.microsoft.com/en-us/platform/support/policy.

## Local delivery
Build in the existing repository, not hosted Sites infrastructure: the requested ASP.NET Core / SQL Server backend requires an appropriate host and identity first. No deployment or public exposure.
Use Windows-integrated LocalDB for development with no checked-in secrets.

## Incremental feature scope
Deliver the shell, dashboard, calendar and explicit-save journal first. All eight reflection prompts are optional. The PRD's one-entry-per-date rule is preserved; a module tag attributes that entry. Multiple module-specific sections and autosave need a subsequent iteration.
Channel navigation labels are requested product navigation, not seeded channel data. Actual channel records and metrics will be user-created.
Task and content quick actions await their domain APIs; do not provide fake successful submissions.
Chart.js, PWA and external integrations are deferred until their feature milestones.

## Known dependency findings
The installed lucide-angular package is deprecated in favor of @lucide/angular; migrate after verifying the replacement API. Runtime npm audit is clean. Full audit currently reports 10 moderate and one high development-tool findings. Compatible audit fix did not resolve them; do not force downgrade Angular. NuGet audit metadata retrieval currently fails, though cached package restore and builds succeed. These remain release follow-ups.


## 2026-12-03 Phone-first navigation and deployment direction
Phone-first is now the primary layout requirement. Added a monthly touch calendar alongside the dense annual overview. This extends the PRD calendar presentation without changing activity semantics.
An original code-native SVG is used for the logo and favicon; no raster dependency is required.
Recommend Azure App Service with Azure SQL and same-origin frontend/API serving after identity, ownership, migrations and recovery safeguards are implemented. Vercel remains an optional Angular frontend host; using it would require a separately hosted API/database and deliberate cookie/proxy configuration. No infrastructure provisioned and no public deployment authorized or performed.
# 2026-12-03 Security and design workflow

2026-12-04: apply the supplied Stitch foundation board as a shared semantic stylesheet and reusable authentication scene, retaining existing Angular behavior. Do not ship the export's CDN runtime or static example data. Bundle fonts with license notices and use original locally generated decorative imagery because the supplied image URLs require Google sign-in. Authentication remains required; no preview bypass was added to inspect private screens.

Visual direction update: the owner explicitly requests more visually appealing, image-rich screens. The original no-images restraint is superseded. Use the version 2 Stitch brief to explore cinematic photography, editorial typography and richer surfaces; preserve responsive behavior and approve the dashboard before application redesign.

Update: the owner requested browser-based signup instead of terminal account creation. This supersedes the original registration-off decision below. Registration uses Identity, validation, CSRF and rate limiting; it grants no access to legacy or other accounts' records. Hosting remains gated; email verification and abuse controls for a public hosted signup service require release review.

- Use ASP.NET Core Identity with same-origin HttpOnly cookies, not browser-stored bearer tokens. Keep public registration off for a private personal app. Operator account recovery avoids pretending email delivery exists.
- Scope existing data by the session's owner ID and use a composite owner/date key. Quarantine pre-identity records until explicitly assigned; never grant them automatically to the first registrant.
- Apply EF migrations explicitly after an encrypted backup. Refuse startup with pending migrations.
- Use SQL checksums, local encrypted backup envelopes and isolated restore/DBCC verification for this Windows LocalDB phase. DPAPI is a local recovery choice, not portable disaster recovery; production requires a different managed arrangement.
- Validate the security stamp on every request for immediate all-device revocation. The extra database lookup is acceptable at personal-app scale.
- Hold further visual redesign until approved Google Stitch designs arrive. Shared design tokens and device-specific screen frames precede implementation; future mockups do not authorize fabricated production content.


## 2026-12-03 Authentication UX
Use one small password-visibility component while preserving native input validation and password-manager autocomplete. Keep signup then sign-in; after verified sign-in use location.replace('/overview') to enter a fresh authenticated shell and remove the login page from browser history. Authenticated visitors to guest routes redirect to overview. Do not persist password visibility or password text.

## 2026-12-05 Writing-first journal
Lead with one freewriting surface; keep guided prompts optional and collapsed. Preserve the eight-field persistence contract: slot zero (previously the planning answer) is displayed as the main writing surface, while slots one through seven retain their existing prompt meanings. No answers are moved or discarded. A separate story field can be introduced with a versioned migration if independent planning becomes a real feature.
Use a three-row editor layout with one scrolling middle region instead of a sticky footer inside the form. Track the visual viewport for keyboard-constrained space, with safe-area padding; physical Safari testing is still required. Resize textareas after rendered model changes as well as typing and window resizing so reopened answers cannot be clipped.

## 2026-12-05 Vercel compiler dependency repair
Pin @emnapi/core and @emnapi/runtime 1.11.3 as frontend development dependencies. Vercel's clean Linux install rejected the Windows-generated lockfile because these optional compiler peers were only recorded under a bundled platform package. Explicit root entries preserve reproducible npm ci rather than bypassing the lockfile in production.

Hosted API compilation rewrites relative .ts imports to emitted .js paths. Local Node TypeScript tests retain source imports; deployment must additionally smoke-test the compiled entrypoint.
2026-12-06: Load production styles synchronously (inlineCritical false). This avoids inline onload handlers under script-src self; retain the existing CSP. Root build validates emitted stylesheet tags to prevent recurrence.
2026-12-06: Compact the editor using actual visual viewport height. Lock body position with scroll restoration to avoid iOS background panning. Bound textarea growth by the writing pane, allowing native internal scrolling for long entries; avoid resetting height during typing once capped. Notifications controlled by the OS cannot be repositioned by the website; app return/viewport changes trigger a resync.
2026-12-06: Owner requested private YouTube analytics. Use OAuth rather than an API-key-only public-data integration. Request channel/analytics read-only scopes, encrypt server-managed tokens with account/slot AAD, use active-session RLS, and fetch reports on demand. Chart.js provides responsive tooltips with an accessible data table, no animation and theme updates. Missing reports are gaps, not zeroes. Keep connection setup separate from the journal schema.

## 2026-12-06 Teleorithm correction and TeleoTales
Use one small typed channel registry shared by Angular and the hosted API. Preserve the historical teliorhythm identifier while correcting the label and canonical page to Teleorithm: changing the encryption binding would require unnecessary re-encryption or reconnection. Add independent teleotales storage/route with the same existing analytics and journal features. A transactional forward migration expands checks/save validation without changing rows or owner grants. Existing Google client/scopes/callback serve all three channels; each needs separate owner consent.

## 2026-12-07 Cleanup and alignment fixes
Fixed the mobile bottom-navigation selector mismatch (`.bottom-nav` in `ascent.css`), made the calendar footer count honor the active module filter using shared pure helpers in `core/models.ts`, surfaced returned public upload counts (`totals.uploads`) in `YoutubePanel` without altering the four-card grid, removed the unreachable `reports` branch inside the `growth`/`goals` placeholder, added `"type": "module"` to `apps/web/package.json` for clean ESM test execution, and aligned `AGENTS.md` and `project status.md` with the three-channel hosted stack.
