# Momentum decisions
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

