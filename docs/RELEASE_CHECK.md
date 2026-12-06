# Release check — 5 December 2026

## 6 December 2026: hosted verification

Momentum is deployed at https://momentum-ayush.vercel.app from commit 75e4db7. Supabase initial schema was applied successfully in Mumbai. Exact confirmation/recovery callbacks are configured, email confirmation remains enabled and the password minimum is 12 characters. Fixed compiler dependency-lock entries and TypeScript emitted import paths during actual deployment verification.

Live smoke checks pass: health returns 200 with Supabase mode; CSRF endpoint sets Secure/HttpOnly/SameSite=Strict cookies; anonymous account/journal reads return 401; foreign-origin mutations return 403; malformed signup returns 400 without creating an account. Hosted signup page renders. These checks do not prove signed-in persistence or email delivery.

Pending owner account creation and confirmation, signed-in save/reopen and cross-device checks, hosted account isolation/revocation/recovery checks, and a cloud backup restoration drill. Existing LocalDB records have not been migrated. Historical .NET production restrictions below apply to the retained legacy backend, not the deployed TypeScript API.

## Later update: Vercel migration

The owner approved Vercel + Supabase, replacing the hosted .NET path described below. New server type checks, 26 API/database checks, frontend build and 3 calendar checks pass; all 50 legacy checks still pass. Supabase migration ownership tests run in embedded PostgreSQL; provider authentication is mocked in API tests. New runtime dependencies audit clean. Recovery/confirmation UI checked on a phone-sized viewport. Follow VERCEL_SETUP.md; actual project provisioning, email, live authentication/persistence and backup restoration are **not yet verified**. Both CLIs lack authenticated deployment access. Historical tooling advisories and physical-device limitations below remain relevant.

## Result

Verified development milestone; **not approved for public deployment**. The API deliberately refuses Production startup and non-Windows execution. Do not bypass those checks by exposing Development mode.

## Automated verification

- Angular production build: passed (301.08 kB initial bundle, estimated 80.49 kB transferred).
- Calendar suite: all 3 tests passed (leap/century years, date boundaries, local dates, neutral rest/blank entries).
- ASP.NET Core build: passed. A running preview initially locked output files; stopped that verified process, rebuilt, and restarted it successfully.
- API suite: all 50 checks passed against unique synthetic SQL databases. Covers signup validation/duplicates, login, HttpOnly cookies, anonymous access, CSRF, owner isolation/forged ownership, same-date records across owners, stale versions, current-version edits, malformed dates, year boundaries, invalid/null timezones and fields, unknown modules, 10,000-character preservation, oversize rejection, future reflection rejection, future rest/unmarking, no-store responses, password changes, session revocation/recovery, migration reapplication and encrypted backup/restore with overwrite guards.
- Common secret-pattern and private-artifact scan of tracked/candidate source files: no matches. Database, backup, local-test and environment files remain excluded. This is not an exhaustive security audit.
- Git whitespace check: passed.

## Browser verification

Used the actual production frontend bundle with a separate in-memory synthetic API fixture; no personal journal content was used.

- All nine workspace routes rendered at 320, 820 and 1440px without page-level horizontal overflow.
- Dark phone journal inspected; prior light/dark checks and 393px/short-height editor checks remain applicable.
- Unsaved-close cancellation retained the draft.
- Explicit save, automatic Saved indicator (without an extra interaction), close/reopen and content restoration passed after the refresh fix. No browser console errors in that final flow.
- Prior task verified long-entry expansion on initial render/reopen, optional prompts and stable footer on phone/tablet/desktop.

These checks do not certify every button, browser or physical device. Physical iOS/iPadOS keyboard, Safari, screen-reader and zoom checks remain open. Signup/login server behavior is covered by integration tests; full browser account lifecycle and network-failure scenarios need additional end-to-end coverage.

## Defects found and corrected

1. Malformed route-date binding returned HTTP 500 in Development. The exception handler now preserves BadHttpRequestException status codes; regression coverage requires 400.
2. Asynchronous journal save completion could remain visually stuck at Saving until another interaction. Explicit change-detection notification now updates completion/error state. Applied the same notification to login, signup and account operation completion paths.
3. Added bounded HTTP waits to the API test runner so unavailable services cannot hang requests indefinitely.

## Dependency review

Runtime npm audit reported zero advisories. Full tooling audit reports 10 moderate and 1 high advisory after compatible npm audit fixes; affected chains include Angular CLI/pacote, glob/minimatch and tar. Do not use audit --force: its proposed CLI downgrade is a breaking change. Resolve and retest the toolchain before public release.

The separate .NET transitive vulnerability command completed with no vulnerable packages listed. The build still reports NU1900 because its advisory-feed lookup failed; treat advisory coverage as incomplete until a clean network-enabled restore/audit succeeds.

## Deployment blockers

- Select and provision hosting for ASP.NET Core and hosted SQL; the laptop's LocalDB is not a cloud database.
- Configure HTTPS, same-origin API routing, secure production cookies, secrets, persistent hosted key protection and appropriate proxy/host handling.
- Replace/adapt Windows DPAPI/local backup storage with independently recoverable off-device backups and prove restore in the target environment.
- Review hosted signup abuse prevention and account recovery; email verification/recovery is not implemented.
- Resolve outstanding dependency findings and complete device/accessibility checks.
- Goal/content/growth management and reporting remain placeholder modules, not completed MVP features; autosave, exports/deletion and PWA remain deferred.

The existing GitHub repository is public. Push contains application source and documentation, not personal database contents or credentials.
