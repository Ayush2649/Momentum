# Momentum deployment guidance

**Hosting choice superseded, 5 December 2026:** the owner selected Vercel + Supabase and approved the backend migration. Follow [VERCEL_SETUP.md](VERCEL_SETUP.md). The Azure/LocalDB guidance below describes the retained legacy implementation.

The current database is SQL Server LocalDB named MomentumDevelopment on the development laptop. Angular reads and saves day records through the ASP.NET Core API. Only theme preference is stored in localStorage; unsaved drafts remain in memory. Saved entries are real database records, but no cloud synchronization or external YouTube analytics exists yet.

For this stack, prefer Azure App Service serving the Angular build and ASP.NET Core API under one origin, with Azure SQL as the shared database. This avoids an extra cross-origin session configuration and matches the existing EF SQL Server provider. It is a recommendation, not a selected paid plan.

Vercel can serve the Angular frontend. Do not assume uploading the repository deploys the existing ASP.NET Core server or LocalDB. The current backend must be provisioned separately or adapted to a supported hosting model; LocalDB must be replaced by a hosted database. Confirm cost and hosting limits before selecting a plan.

Authentication, owner-scoped access, sessions/CSRF protection, EF migrations and encrypted local backup/restore are now implemented. Before deployment: configure HTTPS, hosted persistent key protection, managed secrets, hosted SQL and independently recoverable off-device backups; resolve dependency advisories and verify mobile Safari. Keep the production-startup prohibition until these gates are met. Windows DPAPI and local backup paths must be replaced or adapted deliberately for hosting. See SECURITY_AND_RECOVERY.md. Do not expose the development API to the internet.

Sources checked December 2026:
- https://vercel.com/docs/functions/runtimes
- https://learn.microsoft.com/en-us/azure/app-service/tutorial-dotnetcore-sqldb-app
