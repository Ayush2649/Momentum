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
$env:ASPNETCORE_ENVIRONMENT='Development'
dotnet run --project apps/api --no-launch-profile
```

In another terminal:

```powershell
npm --prefix apps/web start
```

Open http://127.0.0.1:4200. API binds to 127.0.0.1:5099. The first start creates MomentumDevelopment in LocalDB using Windows integrated authentication. No password is stored. Override ConnectionStrings__Momentum through the environment if needed. Development startup uses EnsureCreated; do not point it at an existing production database.

## Verify
```powershell
npm --prefix apps/web run build
npm --prefix apps/web test
dotnet build apps/api
```

API integration tests use a separate database. Start another API process with:
```powershell
$env:ASPNETCORE_ENVIRONMENT='Development'
$env:ConnectionStrings__Momentum='Server=(localdb)\MSSQLLocalDB;Database=MomentumIntegrationTests;Integrated Security=true;TrustServerCertificate=true'
$env:LocalUrl='http://127.0.0.1:5100'
dotnet run --project apps/api --no-launch-profile
```
Then run `pwsh -File scripts/test-api.ps1`. The test database retains only synthetic test records and is separate from workspace data.

## Documentation
- [PRD](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Decisions](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Progress and limitations](docs/PROGRESS.md)

There are no YouTube credentials, external analytics, production authentication, or deployment configuration in this milestone.

