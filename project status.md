# Momentum — Project Status, Decisions and Handoff

Last consolidated: **7 December 2026 · Asia/Calcutta**

This is the current project handoff: what exists, what is deployed, why decisions were made, what has been tested, and what remains unfinished. It consolidates the repository documents and work completed in the development conversation. Historical documents contain superseded milestones; use the current-state sections here before interpreting older “not deployed” or “no signup” statements.

**No passwords, OAuth secrets, encryption keys, tokens, personal email addresses, journal contents or confidential employer information belong in this file.**

## 1. Current position

- **Live application:** https://momentum-ayush.vercel.app
- **Repository:** https://github.com/Ayush2649/Momentum — verified public during development.
- **Working branch:** `main`. Implementation work is committed and pushed; documentation updates may trigger another Vercel build.
- **Product stage:** deployed foundation and partial feature set, **not the complete PRD/MVP**.
- **Working core:** authentication screens/API, owner-scoped saved journals, annual/monthly calendar, themes, responsive navigation, and saved-activity dashboard graphs.
- **YouTube:** server configuration is deployed, owner completed Bit by Bit consent, and the live page shows the returned channel name plus real reports/charts for 28-day and 365-day ranges. **Teleorithm consent and comparison with YouTube Studio remain pending.**
- **Highest operational gaps:** Google connection completion, real hosted end-to-end account/channel verification, physical iPhone/iPad keyboard verification, and cloud backup restoration.
- **Most recent user priority:** resume YouTube cloud configuration after completing this comprehensive handoff.

Status meanings: **Implemented** means code exists; **Deployed** means it was observed on the live application; **Verified** always refers to the specific check described. These terms do not imply every device, account lifecycle or failure case has passed.

## 2. Product vision and principles

Momentum is a premium private personal operating system for translating goals into sustainable daily action and understanding progress. It brings together reflection, planning, creative work and professional growth. The original planning horizon was 2027, but the application must work beyond that year without code changes.

Primary modules: dashboard, interactive calendar, journaling, Bit by Bit, Teleorithm, TeleoTales, professional growth, goals/milestones, and analytics/reporting. Future fitness/wellbeing modules must fit without rebuilding the platform.

Non-negotiable principles:

- Phone-first; also usable on tablets and laptops, with touch targets, safe areas and keyboard-aware editing.
- Real recorded/provider data only. No invented analytics, seeded personal accomplishments or fake successful actions.
- Rest and missing entries are neutral. No punitive streaks or personal-worth score.
- Clean, readable standalone Angular features and typed models; avoid microservices and generic plugin frameworks without demonstrated need.
- Privacy, ownership checks and credential protection are required throughout.
- Never store confidential employer information. Professional records must be personal, public or sanitized.
- Build incrementally, verify relevant behavior, and document decisions and limits honestly.

## 3. Current architecture versus the original stack

| Area | Current hosted implementation | Original/retained implementation |
| --- | --- | --- |
| UI | Angular 21, standalone components, TypeScript 5.9, Angular signals | Owner initially preferred Angular 20 |
| Styling | Tailwind CSS 4 plus shared CSS and local assets | Same frontend lineage |
| Charts | Chart.js 4.5.1, accessible table alternatives | Originally deferred until real reporting existed |
| Runtime | Node.js 24 | .NET 10 retained for local backend |
| API | One same-origin TypeScript Vercel function | ASP.NET Core Web API/C# in `apps/api` |
| Identity/database | Supabase Auth and PostgreSQL | ASP.NET Core Identity, EF Core 10 and SQL Server LocalDB |
| Hosting | Vercel, repository root build | Azure App Service/Azure SQL was an earlier recommendation, superseded |
| YouTube authorization | Official Google OAuth library 11.3.4, server-managed credentials | API-key-only public statistics was considered but does not satisfy private reports |
| Source control | GitHub | Repository retained throughout |
| PWA | Planned; installability/offline capability not completed | Original preferred capability |

**Why the hosted stack changed:** the owner explicitly wanted a simpler Vercel deployment. The hosted .NET/SQL Server approach needed separate infrastructure and more operational setup. The approved replacement keeps the Angular UI and HTTP contract while hosting a small TypeScript adapter with Supabase persistence. The old backend and its data were preserved for separate migration.

Do not accidentally deploy the old .NET Development server or interpret its local production-startup restrictions as restrictions on the deployed TypeScript API.

### Main code locations

| Path | Responsibility |
| --- | --- |
| `apps/web/src/app/app.*` | Application shell, navigation and appearance |
| `apps/web/src/app/app.routes.ts` | Lazy screens, authentication guards and unsaved-change guard |
| `apps/web/src/app/auth/` | Sign-in, signup, recovery, account controls, password visibility, authentication scene |
| `apps/web/src/app/workspace/` | Dashboard/calendar/journal host and viewport-aware journal editing |
| `apps/web/src/app/insights/` | Chart component, pure activity calculations and YouTube panel |
| `apps/web/src/app/core/` | Typed journal/calendar models, session/request wrapper, saved-record store |
| `apps/web/src/styles.css`, `responsive.css`, `ascent.css` | Base, responsive and Quiet Ascent presentation |
| `apps/web/public/` | Local logo, photography, fonts and license files |
| `api/index.ts` | Vercel entrypoint |
| `server/handler.ts` | Existing app API, authentication/CSRF/session checks and route dispatch |
| `server/supabase.ts`, `validation.ts` | Server-managed Supabase cookies/configuration and validation |
| `server/youtube.ts` | Google OAuth, token encryption, reports and disconnect |
| `supabase/migrations/` | Hosted schema and ownership policies |
| `apps/api/` | Legacy .NET/EF/LocalDB code, migrations, admin and recovery operations |
| `tests/server/`, `apps/web/tests/` | Hosted API/database/security and frontend calculation/calendar checks |
| `scripts/` | Build-output guard, local API runner, legacy API tests and backup helper |

New modules should become separate feature components/routes as they grow. The workspace component must not become a permanent all-module framework.

## 4. Feature inventory and actual scope

### Authentication and account access — implemented/deployed, lifecycle verification incomplete

- Signup, sign-in, recovery request, password reset, account password change, local sign-out and all-device sign-out endpoints/screens exist.
- Email confirmation is enabled in Supabase. Password minimum is 12 characters; server validation rejects invalid/oversized input.
- Reusable eye/eye-off buttons work on password fields; masking starts enabled.
- Successful sign-in verifies the session and navigates directly to `/overview`; authenticated visitors to guest screens are redirected.
- Hosted authentication uses Supabase-managed accounts and server-side HttpOnly cookies. Passwords are not stored by Angular.
- Recovery responses avoid revealing whether an account exists. Provider failures return generic messages.
- Confirmation/recovery uses PKCE; links should be opened in the browser/device that requested them.
- **Not certified:** complete live email delivery, recovery/password-change/revocation lifecycle across real devices. Default Supabase mail restrictions and supported SMTP configuration remain relevant before broader use.

### Calendar — implemented/deployed

- GitHub-style annual activity calendar, year navigation, month view for touch devices, module filter, date jump, keyboard navigation and date labels.
- Correct leap-year/year-boundary handling; supported dates currently span 1900–2200.
- Future, blank, recorded and planned-rest states are distinguished. One nonblank journal counts as one recorded day; not a productivity score.
- Rest can coexist with reflection. Future rest can be planned; future retrospective writing is rejected by server/database checks.
- Opening a day opens that owner's draft or saved entry.
- **Deferred:** configurable week start/timezone, richer task/publication/learning events and independent activity aggregation from future modules.

### Daily journal — implemented/deployed, physical-device issues still require verification

- One entry per owner/date. Main freewriting surface plus seven optional expandable prompts.
- Eight persisted reflection slots retained; slot zero, formerly the planning prompt, is now shown as freewriting. Historical text was not moved or discarded.
- One module tag attributes the whole day: personal, Bit by Bit, Teleorithm, TeleoTales or professional growth.
- Explicit Save with unsaved/saving/saved/failure states. Only server acknowledgement counts as Saved.
- Version-based concurrency: competing stale edits return a conflict instead of overwriting newer data.
- Unsaved-close/navigation warning; network failures retain the in-memory draft. Browser/tab closure can still lose an unsaved draft.
- Each reflection string is limited to 10,000 characters. Future-writing and malformed data are rejected server-side and in the database.
- Dialog has focus handling, Escape, keyboard save and separate header/content/save rows.
- **Not implemented:** autosave, full-text/date/tag search UI, entry deletion, tags, goal links, independent module sections or offline drafts.

### Mobile journal hardening — implemented, incomplete real-iOS verification

- Observe `visualViewport` height/offset, resize/pan, focus, page return and document visibility.
- Compact header/footer and hide secondary introductory content when usable height is below 520px.
- Lock the page behind the editor and restore its previous scroll position on close.
- Cap expanding fields to the writing pane; long text scrolls internally. Avoid resetting field height on every keystroke once capped.
- Safe-area padding includes landscape left/right insets. Text fields use phone-readable sizes.
- A synthetic 393×360 preview showed the text field above the compact Save row.
- **Important limit:** browser automation timed out during the end-of-long-entry caret/save check. Physical Safari/iPhone/iPad keyboard opening/closing, notification interruptions, rotation, zoom and app-return behavior have not been comprehensively certified. The website cannot control an OS notification overlay; it can react to viewport/visibility changes.

### Dashboard and reporting — implemented/deployed increment

- Current date, quick journal access, calendar, recent reflections, theme-aware cards and decorative imagery.
- Saved-activity metrics: reflection days, rest days, reflected-on areas and latest reflection.
- Monthly reflection chart describes recording activity, not personal achievement. Future months are not invented zeroes.
- Chart.js tooltips, responsive canvas containers, light/dark theme updates and accessible data tables. Chart animation is disabled.
- YouTube panel appears on home, all three channel pages and reports; explicit loading, setup, error and empty-report states.
- **Still placeholders:** actual tasks/priorities, due milestones, goal completion, learning accomplishments and next content items. No real goals/tasks exist merely because their navigation/cards exist.
- **Not yet connected:** private channel graphs require completion of Google/Vercel setup below.

### Bit by Bit, Teleorithm and TeleoTales — analytics implementation, pipeline planned

- Three named channel workspaces and separate Google connections are supported. Google returns the actual connected channel name/ID; navigation labels are not seeded production metrics.
- Read-only Google authorization, per-owner connection storage, channel reporting and disconnect are implemented.
- Bit by Bit is connected on the live app after owner consent. Returned channel name matches the intended workspace, and real views/watch-hours/subscriber reports and charts loaded for 28-day and 365-day periods. Private values are deliberately excluded from this public repository. Teleorithm is not connected yet; its own Google account chooser is prepared.
- Periods: 28, 90 and 365 days. Metrics: daily views, estimated watch hours, net subscribers and rounded/hidden public subscriber count.
- Missing report dates remain gaps. Empty reports say Not reported. Summaries cover returned rows, with timestamps and processing-delay notes.
- Reports use bounded warm-server memory caching for up to five minutes per owner/channel/period; session/ownership checks still run first. No background polling.
- Disconnect removes Momentum's stored credentials and cached report data. Removing Google's underlying grant is a separate Google Account action.
- **Outside this increment:** revenue/monetary permissions, uploads/edits/deletes, automated publication, ideas/scripts/checklists/content boards and scheduling.

### Professional growth, goals and future modules — mostly planned

- `/growth` and `/goals` are honest placeholders; their reflection attribution already works.
- Skills, learning plans, sanitized achievements, goals, milestones, actions, progress methods, pause/archive, dependencies and evidence links still need domain models/APIs/screens.
- Fitness/wellbeing is a future extension, not an implemented health feature.
- Export, account/data deletion, PWA/offline experience, reminders and broader integrations remain planned.

## 5. Screens and routes

| Route | Current contents |
| --- | --- |
| `/login` | Sign-in and links to signup/recovery |
| `/signup` | Email, password/confirmation and confirmation-aware result |
| `/recover` | Generic email-recovery request |
| `/reset-password` | Authenticated recovery password form |
| `/overview` | Dashboard, recorded-activity graph, YouTube panel, calendar and recent reflections |
| `/calendar` | Annual/monthly activity calendar and day editing |
| `/journal` | Recent saved entries and day editor |
| `/bit-by-bit`, `/teleorithm`, `/teleotales` | Corresponding YouTube connection/report panel; `/teliorhythm` redirects to `/teleorithm` |
| `/growth`, `/goals` | Planned-module placeholders and journal action |
| `/reports` | YouTube report panel; broader personal reporting remains incomplete |
| `/settings` | Account/security controls, appearance/privacy guidance and OAuth failure guidance |

The root redirects to overview; unknown routes do likewise. Workspace routes require app authentication and guard against leaving an unsaved draft.

## 6. Persistence, security and recovery

### Hosted data

- Supabase PostgreSQL stores journal records and encrypted YouTube connections; Supabase Auth stores accounts.
- Journal key: owner ID + local calendar date. Record includes rest, module, eight reflection strings and version.
- The journal `save_day` function derives owner from the verified JWT, validates data/timezone/future rules and performs atomic versioned writes. Clients cannot write the journal table directly.
- Reads and writes require owner policies plus an active Supabase session, protecting against JWTs outliving sign-out.
- YouTube rows use owner + workspace key, an encrypted token payload, channel metadata and connection timestamp. Table policy checks owner and active session on all operations.
- Google tokens use AES-256-GCM with account/workspace authenticated as additional data. OAuth state is expiring, encrypted, account-bound and paired with PKCE.
- App session cookies are HttpOnly/Secure on HTTPS. Mutations require CSRF token and exact app Origin. API responses are private/no-store.
- No normal application request uses a Supabase service-role key. No journal/auth/Google-token localStorage persistence; theme preference is stored locally.

### Migrations

| Migration | Purpose | Hosted status |
| --- | --- | --- |
| `supabase/migrations/202612050001_momentum.sql` | Journals, validation, owner reads, session check, atomic save | Applied successfully |
| `supabase/migrations/202612060001_youtube.sql` | Owner-scoped encrypted channel connection table | Applied successfully after confirming table absent |
| `supabase/migrations/202612060002_teleotales.sql` | Expand journal/YouTube constraints and `save_day` for TeleoTales while preserving `teliorhythm` rows | Applied successfully |
| `apps/api/Data/Migrations/20261203035740_IdentityAndOwnedDays.cs` | Legacy Identity/owned days and preservation of unowned records | Legacy local path; not the hosted PostgreSQL migration |

Do not rerun an initial migration blindly. Confirm target/schema and recovery plan first. LocalDB accounts/password hashes and entries were **not automatically migrated** to Supabase. Never assign all legacy data to the first registrant.

### Backups

- Legacy Windows LocalDB checksum backups, encrypted envelopes, explicit migration backup and isolated restore/DBCC verification exist and were tested with synthetic databases.
- Windows DPAPI protection is machine-specific; those backups do not restore hosted PostgreSQL.
- **Hosted automatic recoverable backups must not be assumed from the Supabase Free plan.** No cloud backup/restore drill has been completed.
- Before relying on irreplaceable records, establish managed recovery or encrypted off-device logical dumps and prove restoration in a separate target.
- Google token encryption key needs a protected recovery copy separate from database backups. Losing it requires reconnecting channels unless data is re-encrypted during planned rotation.
- Database files, backup artifacts, `.local`, `.vercel`, local settings and environment files are excluded from Git. Public repository status makes this especially important.

## 7. Deployment and cloud inventory

| Service | Known configuration/status |
| --- | --- |
| GitHub | `Ayush2649/Momentum`, main branch, public source repository |
| Vercel | `momentum-ayush`, Hobby at creation; canonical domain above; repository-root build, Other preset. Package requests Node 24; latest project metadata reports 26.x, so reconcile the project default separately |
| Supabase | Momentum project, South Asia/Mumbai, Free at creation; healthy when checked; three SQL migrations applied, including the TeleoTales expansion |
| Google Cloud | Momentum project `sunny-dialect-516905-g7`; created without activating a free trial |
| Google APIs | YouTube Data API v3 and YouTube Analytics API confirmed enabled |
| Google consent app | Momentum; two read-only YouTube scopes; owner-approved support/developer contacts saved |
| Google OAuth client | Web client created by owner; downloaded JSON validated against correct project and callback, secret not displayed |
| Google audience | External / Testing; owner approved both intended accounts and **two test users were saved and verified** on 6 December |
| Vercel CLI | Owner completed authenticator verification; official CLI logged in and linked to the existing Momentum project/team |

Vercel rewrites `/api/*` to the server function and other routes to Angular. Build output is `apps/web/dist/web/browser`. Do not set Vercel Root Directory to `apps/web`.

Production base settings already configured: `APP_ORIGIN`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. Their values/secrets are not reproduced here. Exact Supabase confirmation/recovery redirects are configured.

YouTube server settings **saved and deployed**: `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_TOKEN_KEY`, all marked Secret and Production-only. The owner explicitly approved sending these specific values to Vercel. The last is a privately generated 32-byte random key represented by 64 hex characters. Values were piped to the official CLI through standard input, kept out of chat/Git/logs, and not placed in Angular files. A Windows-DPAPI-encrypted local key recovery copy exists at ignored `.local/youtube-token-key.dpapi`; this is not portable off-device disaster recovery.

Production redeploy completed successfully at `dpl_8nUb5v3nffw38NBsdWJxANdTo9JY`, aliased to the canonical domain. Health returned 200 and anonymous YouTube access returned 401 with private/no-store. Owner subsequently completed Bit by Bit consent; its callback returned successfully and the authenticated page loaded the returned channel name and real report/chart data. Teleorithm and access-token refresh after expiry remain unverified.

Google callback: `https://momentum-ayush.vercel.app/api/youtube/callback`. Preview/local environments need separate approved exact configuration; arbitrary origins are deliberately rejected.

## 8. Exact next steps for YouTube setup

1. **Google test-user setup completed:** Audience confirms two owner-approved test users. The first connection attempt selected an account different from the initial allowed account and returned access_denied. After explicit owner approval, the missing account was added; a fresh retry passed the test-user gate and reached the Google testing-app warning. Other managing accounts would need separate approval and addition.
2. **Vercel setup completed:** login, project link, all three Production secrets and production redeploy verified. Do not regenerate the encryption key or duplicate the OAuth client.
3. **Bit by Bit connection completed:** owner reviewed the Google testing warning and consent. The callback succeeded, returned channel name matches Bit by Bit, and live reports/charts loaded for 28-day and 365-day periods. Compare the same reporting dates with YouTube Studio before certifying accuracy.
4. Complete the prepared Teleorithm Google account chooser and verify its returned channel identity independently. Choose its managing account/channel rather than assuming it uses the same one as Bit by Bit. A different account outside the two approved users must be added first with owner approval. OAuth state expires after ten minutes; restart from its Connect with Google action if needed.
5. Arrange a separately protected portable backup of the encryption key; the local DPAPI copy alone does not cover loss of the Windows account/device.
6. Verify channel name/ID and compare report dates/values with YouTube Studio. Verify all three channels, access-token refresh, declined/revoked consent, quota/outage handling and disconnect/reconnect.
7. Verify hosted cross-account isolation and backup/key recovery. Keep setup marked partial until these checks pass.

The channel handles have not been supplied. OAuth can discover the authorized channel; the app must never guess channel identity from its navigation label.

## 9. Decision register — what changed and why

| Decision | Reason/trade-off | Current standing |
| --- | --- | --- |
| Establish PRD/architecture before implementation | Review product contract and avoid aimless implementation | Done; later user instruction explicitly authorized development |
| Choose Angular 21 rather than preferred 20 | Recorded support/toolchain decision at project start | Current frontend; exact historical rationale is in DECISIONS |
| Use standalone features, typed models and signals | Readable Angular structure with small state surface | Current |
| Use .NET 10/EF Core/LocalDB initially | Available Windows development stack; no checked-in database password | Retained legacy path |
| Start with shell/calendar/journal | Deliver a useful vertical slice before broad domain models | Foundation delivered; full MVP remains open |
| Keep one journal per owner/date and one module tag | Simple persistence/concurrency model | Current; richer module sections require schema review |
| Make prompts optional | Lower daily journaling friction | Current |
| Replace questionnaire-first editor with freewriting | Owner found the old UI like filling a daily form | Current |
| Preserve all eight slots and old text | Avoid silent data loss during UX change | Current |
| Explicit saves first | Clear acknowledgement and conflict handling; avoid pretending offline/autosave exists | Current; autosave deferred despite original PRD aspiration |
| Add browser signup | Owner rejected terminal provisioning as the normal user flow | Current; older invite-only wording is superseded |
| Eye controls and direct dashboard navigation | Password usability and reliable post-login transition | Current |
| Owner-based keys and session validation | Prevent cross-account access and access after revocation | Current; hosted/legacy implementations differ |
| Quarantine legacy unowned records | First signup must not claim someone else's stored data | Legacy migration behavior |
| Explicit migrations and backup before legacy schema changes | Predictable schema and recoverability | Legacy operations implemented; hosted recovery still open |
| Phone-first monthly calendar plus annual grid | Dense desktop calendar alone is unsuitable for touch | Current |
| Quiet Ascent visual system from Stitch board | Owner wanted imagery and a premium, less bland experience | Current; further per-screen refinement allowed |
| Bundle local fonts and decorative images | Avoid sign-in-protected image URLs, remote runtime dependencies and privacy/network fragility | Current; asset provenance/licenses documented |
| Use a code-native SVG mark | Crisp favicon/navigation at low payload | Current temporary identity; owner requested a better logo and received an external design brief |
| Replace Azure/.NET hosting plan with Vercel/Supabase | Owner explicitly wanted less deployment hassle and approved stack change | Current hosted architecture |
| Preserve the old backend/data | Avoid destructive migration or silent private-data upload | Current; separate data migration pending |
| Use one same-origin API adapter | Simple deployment/cookies, no unnecessary microservices or cross-origin auth | Current |
| Server-managed cookies rather than browser tokens | Reduce token exposure; support session and CSRF controls | Current |
| Database RLS plus atomic save function | Enforce ownership/concurrency even outside frontend code | Current |
| Pin missing compiler peers | Windows lockfile failed Linux `npm ci` on Vercel | Fixed without bypassing lockfile |
| Rewrite emitted TypeScript import extensions | Deployed JavaScript initially tried to import missing `.ts` files | Fixed; compiled entrypoint checked |
| Disable Angular critical-CSS inlining | Inline stylesheet onload handler was blocked by strict script policy | Fixed while retaining CSP; emitted-HTML build guard added |
| Compact editor by visualViewport height | iOS keyboard may shrink usable space without changing CSS media-query height | Implemented; physical verification remains open |
| Lock background scroll and cap long fields | Reduce keyboard panning and keep text/save controls usable | Implemented; preserve scroll once capped |
| React to visibility/page return | Restore sizing after interruptions and navigation | Implemented; cannot control OS overlays |
| Show activity, not achievement, in reflection graphs | Recorded writing is not a measure of personal success | Current |
| Add Chart.js once metrics exist | Responsive interaction and accessible table fallback | Current |
| Use OAuth rather than API-key-only YouTube access | Owner explicitly chose private channel analytics | Implemented; external activation incomplete |
| Request only channel/analytics read-only scopes | Minimum permissions for this increment; no video modification | Current; monetary reports excluded |
| Encrypt Google tokens with owner/workspace binding | Protect credentials even if an encrypted row is exposed to another context | Implemented/tested |
| On-demand, bounded per-owner report caching | Reduce repeat API use without a scheduler or persistent analytics warehouse | Current; cold instances can still consume quota |
| Leave missing report dates as gaps | Avoid fabricated growth/zeroes and misleading totals | Current |
| Avoid publishing OAuth app before configuration/verification | Restrict initial use to intended test accounts | Currently Testing; account allowlist pending |
| Keep runtime dependency audit clean without force-downgrading Angular | Reduce risk while preserving compatible toolchain | Runtime clean at last check; tooling advisories still tracked |

## 10. Verification record and limits

### Latest relevant checks passed

- Angular production build: **312.62 kB initial / 83.64 kB estimated transfer**, with Chart.js in a lazy workspace chunk (verified via `npm run build`, including clean `npm --prefix apps/web ci`).
- TypeScript checks (`npm run typecheck`) and compiled API JavaScript import succeeded.
- Emitted stylesheet guard confirms styles load without inline JavaScript activation.
- **32 hosted API/database/security tests**: session/CSRF/origin rules, validation, conflict behavior, actual embedded-Postgres ownership policies (including `TeleoTales` and `teliorhythm` preservation), encrypted-token tampering/owner binding, OAuth PKCE/state/cookie generation and rejection, and reporting-date boundaries.
- **5 frontend calculation/calendar tests**: leap years/date boundaries, local dates, neutral rest/blank behavior, module filter counting and dashboard counting (running cleanly with zero module-type warnings).
- Retained .NET build passed; NuGet advisory-feed retrieval warning persisted.
- **50 legacy API/recovery checks** passed at the earlier legacy verification milestone, including synthetic encrypted backup/restore. They are not evidence of hosted PostgreSQL recovery.
- Latest server/runtime npm dependency audit reported zero advisories after moving to the current official Google library.
- Synthetic UI previews inspected dashboard metrics/chart/table and channel graphs, including a missing-date gap, phone layout near 393px, and tablet/light/desktop layouts. Synthetic data stayed in ignored local fixtures and was not deployed as production data.
- Live smoke checks: app and health 200, Supabase mode, secure CSRF cookie attributes, anonymous journal/account/YouTube reads denied, foreign-origin mutation denied and malformed signup rejected.
- After YouTube credential deployment: official Vercel redeploy Ready; canonical health 200; anonymous YouTube 401 with private/no-store; real authenticated channel screen shows Connect with Google and launches the correct Google OAuth chooser. Existing application test suites were not rerun for this configuration/documentation-only step.
- After owner consent: live Bit by Bit callback succeeded and channel title plus real report totals/charts loaded for 28-day and 365-day ranges. This verifies the first Google round trip and report retrieval, not independent Studio reconciliation or token refresh after expiry. An attempted chart-data-table interaction failed in automation, so current live table interaction was not verified. No application code changed or suites rerun.

### Explicitly not proven

- Full real hosted email/confirmation/recovery/password-change/revocation lifecycle.
- Full owner-signed-in cross-device save/reopen and race/failure coverage after every recent UI change.
- Every component/button/browser/assistive technology. Some automation calls timed out.
- Physical iOS/iPadOS keyboard, notification interruptions, zoom, rotation and long-entry caret behavior.
- Teleorithm consent/reports, independent Studio comparison for either channel, refresh after access-token expiry, revocation and quota failures. First Bit by Bit consent and live report retrieval succeeded.
- Hosted backup restoration, portable off-device recovery and token-key recovery.
- A comprehensive independent security audit or complete accessibility audit.

### Known maintenance findings

- `lucide-angular` is deprecated in favor of `@lucide/angular`; migrate after checking API compatibility.
- Frontend development-tool audit previously reported 10 moderate and 1 high advisory; compatible fixes did not resolve all. Do not use a forced Angular downgrade to suppress the report.
- NuGet advisory metadata retrieval sometimes fails. Record the warning rather than treating successful compilation as a clean audit.
- Older roadmap/release/security documents include historical restrictions or milestones. Cross-check dates and this current handoff before acting.

## 11. Important defect history

| Problem found | Correction/evidence |
| --- | --- |
| Preview served old signup UI | Restarted Angular polling preview; checked actual signup screen |
| Malformed legacy API requests returned 500 | Preserved appropriate client error codes; expanded API regression suite |
| Save/login completion sometimes waited for another interaction | Explicit Angular change-detection notification on async plain-property completion |
| Saved long text was clipped | Recompute field size when rendered model values change |
| Journal footer/keyboard layout was poor | Separate grid rows; later visual-viewport compaction, background scroll lock and bounded fields |
| First Vercel build failed missing optional compiler peer lock entries | Added explicit compatible compiler peers and verified clean install |
| First hosted API failed module resolution | Rewrite `.ts` imports to emitted `.js` paths and test compiled entrypoint |
| Deployed UI lost most styling | Disable critical-CSS deferred activation blocked by CSP; add build-output guard |
| Initial GitHub push of dashboard reset connection | Retried and verified remote commit before confirming deployment |

These corrections do not erase the remaining device/operational verification requirements.

## 12. Next development priorities

1. Complete Teleorithm consent and reconcile all three channel reports with Studio; Bit by Bit consent and first real report retrieval now work. Then verify refresh, revocation and quota failures.
2. Verify/revise the daily phone experience on physical iPhone and iPad, especially keyboard/caret/save behavior and app interruptions.
3. Establish and rehearse cloud backup/key restoration before relying on irreplaceable records.
4. Complete hosted account lifecycle and cross-account/cross-device tests; address tooling/accessibility findings.
5. Add real actions/priorities and goals/milestones so dashboard focus cards show actionable records.
6. Build channel content pipelines and professional-growth records with reviewed models and ownership tests.
7. Add journal search, reviewed autosave, export/deletion and richer reporting/period comparisons.
8. Complete PWA/installability/offline behavior; consider reminders and wellbeing only after requirements review.

No automatic video publication, paid infrastructure upgrade or destructive data migration has been authorized merely by this roadmap.

## 13. Working commands and maintenance rules

Run from the repository root:

```powershell
npm run typecheck
npm test
npm --prefix apps/web test
npm --prefix apps/web run build
node scripts/check-web-output.mjs
dotnet build apps/api
```

`npm run build` is the Vercel build path and includes frontend dependency install and the emitted-CSS guard. For legacy integration checks, see `scripts/test-api.ps1`; it uses isolated synthetic databases and requires appropriate local access. Local hosted-API development uses ignored `.env.local`, `npm run dev:api`, then `npm --prefix apps/web start` in another terminal. Stop the legacy API first because both implementations use the same local API port.

Windows native compiler dependencies can be locked by a running preview. Identify and stop only the relevant Momentum preview before reinstall/build operations; do not kill unrelated applications. Some checks needed normal local-network/key-store access beyond restricted execution. Never expose credentials through command output while troubleshooting.

Read PRD, architecture and progress before code changes; run relevant required checks after changes; update progress and decisions. Documentation-only updates do not need an application rebuild/test rerun unless they change executable configuration.

## 14. Supporting documents

- [Product requirements](docs/PRD.md) — full intended requirements and acceptance criteria, broader than delivered scope.
- [Architecture](docs/ARCHITECTURE.md) — design and hosted-stack amendment; historical local sections remain.
- [Decision log](docs/DECISIONS.md) — detailed dated decisions and superseded approaches.
- [Progress history](docs/PROGRESS.md) — chronological implementation/verification evidence.
- [Release checks](docs/RELEASE_CHECK.md) — test scope and operational gaps; historical milestones remain.
- [Vercel setup](docs/VERCEL_SETUP.md) — hosted deployment, auth redirects and migration cautions.
- [YouTube setup](docs/YOUTUBE_SETUP.md) — OAuth variables, private reports and connection-specific verification.
- [Security and recovery](docs/SECURITY_AND_RECOVERY.md) — especially the retained legacy operations.
- [Design system](docs/DESIGN_SYSTEM.md), [Stitch prompts](docs/STITCH_PROMPTS.md), [visual assets](docs/VISUAL_ASSETS.md) — visual direction, prompts, provenance and licenses.
- [Original roadmap](docs/ROADMAP.md) — historical sequencing; use section 12 here for current priorities.

## 15. Updating this handoff

After each meaningful milestone, update feature status, decisions/reasons, deployment evidence, test scope and exact remaining steps. Mark superseded decisions explicitly. Keep secrets and private content out. Never turn “implemented,” “a build passed” or “a screenshot looked correct” into a claim that live credentials, recovery or every physical-device interaction has been verified.

## 16. Channel expansion - 6 December 2026
Owner corrected Teleorithm spelling and requested TeleoTales with the same features. A typed registry now drives channel navigation, selectors, API validation, journal areas and cards. Teleorithm preserves storage ID teliorhythm for existing encrypted connections/history; canonical /teleorithm accepts old /teliorhythm links through a redirect. TeleoTales has independent teleotales slot/page, with the same read-only connect/disconnect, 28/90/365-day reports, graphs and tables. No credentials rotated or metrics fabricated.

Migration 202612060002_teleotales.sql passed embedded Postgres tests and was successfully applied to hosted Supabase. Existing rows, owner policies and function grants are preserved. Frontend build/CSS guard, four frontend/calendar tests, 32 API/security checks, .NET build and 53 isolated legacy API/recovery checks passed. Type checks and compiled API import passed. Hosted deployment verification is in progress.

## 17. Cleanup and alignment fixes - 7 December 2026
Fixed the `.bottom-nav` selector mismatch in `ascent.css`, wired the calendar footer count to honor the active module filter via shared helpers in `core/models.ts`, surfaced returned `totals.uploads` in `YoutubePanel`, removed the dead `reports` ternary in `workspace.html`, added `"type": "module"` to `apps/web/package.json` for warning-free ESM tests, and aligned `AGENTS.md` and this handoff with the three-channel hosted stack. Full `npm run build` (`typecheck`, clean `npm --prefix apps/web ci`, `ng build`, emitted-CSS guard), 32 hosted API/database tests, 5 frontend tests and `dotnet build apps/api` (with existing `NU1900` advisory warning) passed. Hosted deployment verification after push remains pending.
