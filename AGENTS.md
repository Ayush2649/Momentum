# Momentum development instructions
Read docs/PRD.md, docs/ARCHITECTURE.md and docs/PROGRESS.md before changing code.
Use Angular standalone feature components and typed models with the hosted TypeScript API and Supabase Auth/PostgreSQL (retaining ASP.NET Core and EF Core SQL Server for local legacy support).
Keep private data out of fixtures, logs and source control. Never use confidential employer information.
Do not enable production deployment until authentication, ownership checks and release safeguards exist.
Do not fabricate analytics. Rest and missing entries are neutral. Never hardcode a planning year.
Run typecheck, server tests, frontend build, output check, calendar/activity tests, and (when legacy backend or shared contracts change) legacy backend build and API tests after changes.
Update progress and decisions. Avoid microservices and generic frameworks without demonstrated need.

