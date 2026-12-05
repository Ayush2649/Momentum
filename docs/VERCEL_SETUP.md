# Momentum on Vercel + Supabase

Angular and the TypeScript API deploy together on Vercel. Supabase stores accounts and journals. No laptop process is required after hosted setup. The old .NET/LocalDB code is preserved, not deployed.

## Supabase project

Create a project in your account. Review the plan cost and backup retention. Keep the database password in your password manager, never in Git or chat.

Run `supabase/migrations/202612050001_momentum.sql` **once on a new project** using its SQL Editor, or apply it through the Supabase CLI migrations workflow. It creates owner-only read policies, session-revocation checks and an atomic versioned-save function. Do not run this initial migration on an already initialized database.

From project API/connection settings, obtain the Project URL and **publishable key** (legacy anon key also supported). Never use a service-role or secret key: application requests must use the signed-in user's database permissions.

## Vercel project

Import `Ayush2649/Momentum`. Keep **Root Directory at the repository root**, not `apps/web`. Framework preset: Other. Use Node.js 24. The checked-in `vercel.json` specifies build, output and routing.

Add these server environment variables for Production:

| Variable | Value |
| --- | --- |
| SUPABASE_URL | Your project's HTTPS URL |
| SUPABASE_PUBLISHABLE_KEY | Publishable key or legacy anon key |
| APP_ORIGIN | Exact HTTPS origin, e.g. https://your-project.vercel.app, without trailing slash |

Deploy. If the assigned canonical domain differs, update APP_ORIGIN and redeploy before testing. Preview deployments require their own exact APP_ORIGIN and approved auth callbacks; arbitrary preview origins are deliberately rejected. The API returns 503 while configuration is missing rather than pretending saves work.

`/api/*` routes to the Vercel function. Other application routes fall back to Angular. Authentication cookies are HttpOnly/Secure on HTTPS; no auth tokens or journal entries are stored in browser localStorage. CSRF and exact-origin checks protect mutations.

## Email confirmation and recovery

In Supabase Authentication URL Configuration, set Site URL to APP_ORIGIN and allow these exact redirects, replacing the example domain:

- `https://your-project.vercel.app/api/auth/callback`
- `https://your-project.vercel.app/api/auth/callback?next=reset`

Keep email confirmation on, set password minimum length to 12, and configure appropriate auth rate limits. Configure a supported SMTP provider before inviting general users: default Supabase email delivery has restrictions. For owner testing verify that the project's mail configuration permits your address.

Links use PKCE: open confirmation/recovery links in the same browser/device that requested them. Expired or different-browser links return to sign-in with guidance; request a new recovery email from that browser. Do not allow arbitrary callback origins.

## Hosted verification

1. Check `/api/health` reports `mode: supabase`. This validates configuration, not database connectivity.
2. Sign up, receive a real email, confirm and sign in.
3. Save/reload a journal entry and verify it on your phone.
4. Verify a second synthetic account cannot see the first account's entries.
5. Save competing edits from two tabs and confirm a conflict preserves the older draft.
6. Test sign-out, all-device revocation, password change and real password recovery.
7. Prove backup recovery in a separate test project before relying on irreplaceable records.

Local tests use a mocked auth provider and execute actual migration/RLS rules in embedded PostgreSQL. They cannot certify hosted email, project settings or managed backups.

## Backups and existing records

Managed backups depend on the Supabase plan. Do not assume a free project includes automatic recoverable backups. Select managed backups or schedule encrypted off-device logical dumps and test restoration. Keep all backup files outside Git; document auth configuration and secret recovery separately. Local Windows DPAPI backups belong to the old SQL Server database and cannot restore Postgres.

Existing LocalDB accounts/password hashes are not automatically transferred. Create/confirm the hosted account, back up LocalDB, then separately map the selected old owner to the new account and migrate their journal records. These code changes do not upload personal records or modify LocalDB.

## Local development and checks

Copy `.env.example` to ignored `.env.local`, set project values and APP_ORIGIN `http://127.0.0.1:4200`. Stop the legacy .NET process first: both local API implementations use port 5099. Add local callback URLs in Supabase only if testing local email flows.

```powershell
npm ci
npm --prefix apps/web ci
npm run dev:api
# Second terminal:
npm --prefix apps/web start
```

```powershell
npm run typecheck
npm test
npm --prefix apps/web run build
npm --prefix apps/web test
```

Database tests require no Docker, cloud credentials or personal data. Legacy regression checks remain `dotnet build apps/api` and `pwsh -File scripts/test-api.ps1`.

References: [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js), [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [sessions](https://supabase.com/docs/guides/auth/sessions), [backups](https://supabase.com/docs/guides/platform/backups).
