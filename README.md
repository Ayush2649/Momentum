# Momentum
A quiet personal workspace for reflection, planning and meaningful progress.

## Current milestone
Local development foundation with Angular 21, Tailwind CSS, Lucide icons, ASP.NET Core 10 and EF Core 10 / SQL Server LocalDB. Dashboard, calendar, themes, routing and explicitly saved daily reflection are functional. This is not the complete MVP and must not be deployed publicly.

## Run on Windows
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

Authentication and ownership are implemented for local development. There are no YouTube credentials or external analytics. Hosted deployment remains blocked pending production configuration and off-device recovery.



If the development preview stops reflecting edits (for example in a synced folder), stop that frontend process and run: npm --prefix apps/web start -- --poll 1000. Verify the visible page, not just a successful build.

