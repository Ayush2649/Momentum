# Momentum
A quiet personal workspace for reflection, planning and meaningful progress.

**Current project handoff: [project status.md](project%20status.md)** — feature inventory, decisions and reasons, deployment state, verification limits and remaining setup.

## Current milestone
Angular 21 UI with a TypeScript API on Vercel and Supabase Auth/PostgreSQL for hosting. Dashboard, calendar, themes and explicitly saved reflection are functional. This is not the complete MVP.

**Start here: [Vercel + Supabase setup](docs/VERCEL_SETUP.md).** Keep Vercel's Root Directory at the repository root. Deployment still requires project configuration and hosted verification.

The .NET/SQL Server code below is retained as a legacy local implementation and migration source. Its accounts and records are not automatically transferred to Supabase.

## Legacy local .NET app on Windows
Requires Node 24, .NET SDK 10 and SQL Server LocalDB.
From the repository root:

```powershell
npm --prefix apps/web ci
dotnet restore apps/api
dotnet run --project apps/api --launch-profile http -- --admin-migrate true

dotnet run --project apps/api --launch-profile http
```

In another terminal:

```powershell
npm --prefix apps/web start
```

Open http://127.0.0.1:4200, select Create account, then sign in. API binds to 127.0.0.1:5099. Migrations create MomentumDevelopment in LocalDB using Windows integrated authentication. Account creation happens in the browser and stores a password hash in SQL Server; no default password is seeded. On subsequent starts omit migration unless needed. These commands work in Command Prompt and PowerShell. Stop the API before rebuilding it. Existing pre-authentication records are preserved in LegacyDays until explicitly assigned to your account. See [security and recovery](docs/SECURITY_AND_RECOVERY.md) for setup, account recovery, legacy ownership, encrypted backups and restore instructions. Never point development commands at a production database.

## Verify
```powershell
npm --prefix apps/web run build
npm --prefix apps/web test
dotnet build apps/api
```

The API test script manages an isolated server and creates unique synthetic databases:
```powershell
pwsh -File scripts/test-api.ps1
```
It tests authentication, ownership, CSRF, validation, session/password recovery and an actual encrypted backup restore. Port 5100 must be available. The test databases retain only synthetic records and are separate from workspace data.

## Documentation
- [Latest test results and deployment blockers](docs/RELEASE_CHECK.md)
- [PRD](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Decisions](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Progress and limitations](docs/PROGRESS.md)
- [Security and recovery](docs/SECURITY_AND_RECOVERY.md)
- [Google Stitch prompts — all screens](docs/STITCH_PROMPTS.md)

The hosted setup is documented in VERCEL_SETUP.md. There are no YouTube credentials or external analytics. Verify real hosted sign-in, database migration and backup recovery before relying on production data.



If the development preview stops reflecting edits (for example in a synced folder), stop that frontend process and run: npm --prefix apps/web start -- --poll 1000. Verify the visible page, not just a successful build.

