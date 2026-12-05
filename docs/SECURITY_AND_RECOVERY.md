# Security and recovery

Hosted-stack update: Vercel + Supabase replaces .NET/LocalDB for new deployments. Follow VERCEL_SETUP.md for hosted authentication and backup requirements. This runbook remains for preserved local SQL Server data; DPAPI backups do not protect Supabase records.

## Current boundary

Momentum now uses ASP.NET Core Identity, password hashes, HttpOnly SameSite=Strict session cookies, eight-hour absolute sessions, CSRF tokens on mutations, login rate limiting (20 requests/minute/IP) and account lockout (five failed attempts, 15 minutes). In-app signup is enabled with email/password validation, duplicate-account rejection, CSRF and rate limiting. Each new account starts with its own empty workspace. Email verification is not yet configured. All journal reads/writes require authentication and use the owner ID from the verified session. The database key is (OwnerId, Date), with a foreign key to Identity. Client-supplied ownership cannot select another account. Every future private-data endpoint must apply the same ownership rule.

Password changes, operator resets and Sign out all devices revoke existing sessions through security-stamp validation on every request. Normal Sign out clears that browser's cookie; it is not revocation of an already stolen cookie. Use all-device revocation after suspected compromise. No credentials or session tokens are stored in localStorage. Only appearance preference is there; unsaved drafts live in memory.

Local HTTP is allowed only inside the existing loopback-only Development boundary. Production startup remains blocked. HTTPS, hosted key storage, managed secrets, cloud database/network configuration and independently recoverable backups must be established before public hosting. This is not a completed production security review. MFA/passkeys and email-based recovery are not implemented.

## Create your account in the app

Open http://127.0.0.1:4200/signup, enter your email and a unique password, then sign in. No terminal command is needed to create an account. Credentials are stored by the API in SQL Server, with a password hash rather than plaintext. The server currently runs on this laptop, not in the cloud.

## Optional operator setup and recovery

For operator commands below, open PowerShell (not Command Prompt) in the repository root. Stop the API before rebuilding it. Do not send your password through chat or place it in a command argument, source file or environment file.

~~~powershell
$env:ASPNETCORE_ENVIRONMENT='Development'
dotnet build apps/api
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-migrate true
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-create-user true
~~~

The account command prompts for email and a password of at least 12 characters; interactive password input is hidden. Use a unique passphrase and password manager. No personal account or default password is seeded.

Old pre-authentication entries are preserved in LegacyDays and invisible to every account. Assign them explicitly after creating your account:

~~~powershell
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-claim-legacy true --Admin:OwnerEmail 'YOUR_ACCOUNT_EMAIL'
~~~

Replace the email placeholder locally. This operation takes an encrypted backup, copies all legacy entries into the chosen account in one transaction, then clears the quarantine. A conflicting date fails the transaction instead of overwriting a record. Run only against the intended personal database. Fresh databases without legacy records do not need this command.

Start the API and frontend as in README, then sign in. Forgotten password recovery is a local operator command:

~~~powershell
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-reset-password true
~~~

It prompts locally, resets the password, clears lockout and invalidates existing sessions. Access to the Windows account/database is an administrative trust boundary, not something the application can protect against.

## Migrations

EnsureCreated has been removed. Startup checks for pending EF migrations and refuses to run until they are applied explicitly. The initial migration handles both a fresh database and the former Days schema, preserving the latter as LegacyDays. The local migration command backs up any existing accessible database before applying changes. Do not apply generated down-migrations to personal data; recover into an isolated database and review a forward fix.

~~~powershell
dotnet tool restore
dotnet ef migrations list --project apps/api
# After reviewing a new migration:
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-migrate true
~~~

## Backups

~~~powershell
pwsh -File scripts/backup.ps1
# Optional: install the local daily task at 20:00:
pwsh -File scripts/backup.ps1 -InstallDailyTask
~~~

The default backup folder is %LOCALAPPDATA%\Momentum\Backups, outside the repository and OneDrive project directory. Backup files end in .mbackup. SQL Server COPY_ONLY/CHECKSUM and RESTORE VERIFYONLY run before encryption. A temporary raw .bak exists in an owner-restricted directory during the operation and is deleted in finally. Abrupt process termination or power loss can leave a raw temporary file; inspect the restricted folder after interruption. Encrypted output uses a temporary file and is renamed only after successful writing.

Encryption uses ASP.NET Data Protection keys under %LOCALAPPDATA%\Momentum\Keys, protected with Windows DPAPI for the current user. Directories are restricted to that Windows user. The implementation targets local Windows SQL LocalDB; a remote SQL service cannot use these local paths as-is. Full backups are encrypted in memory, suitable for this small personal database; larger databases need streaming/managed backup infrastructure.

**Local recovery only:** copying .mbackup files alone to another device is not a disaster-recovery solution. Recovery depends on the key ring and the original Windows DPAPI profile. Losing the laptop/profile/keys can make these backups unreadable. Keep these keys, do not delete old key files, and establish independently recoverable encrypted off-device backups before hosting or relying on this for irreplaceable information.

The optional scheduled task runs only as the same logged-in Windows user. It stores no password and uses the built API in the current repository path. After moving the repository, reinstall the task; after API changes, rebuild. A sleeping/offline/logged-out laptop cannot guarantee a daily recovery point. Check Windows Task Scheduler's last run/result (0 means success) and the newest .mbackup timestamp. The script does not silently choose a test database. No task is installed automatically.

There is no automatic retention deletion. Monitor disk use; keep at least the most recent verified backup and relevant pre-migration backups. Define off-device retention and deletion policies with the selected hosting provider. Backup files, database files and keys must never be committed.

## Restore drill

Select a full .mbackup path and choose a new database name beginning MomentumRestore_. Existing targets and live database names are rejected. Run locally:

~~~powershell
$env:ASPNETCORE_ENVIRONMENT='Development'
dotnet run --project apps/api --no-build --no-launch-profile -- --admin-restore true --Admin:BackupFile 'FULL_PATH_TO_BACKUP.mbackup' --Admin:RestoreDatabase 'MomentumRestore_ManualCheck'
~~~

Restore decrypts into a restricted temporary file, restores into separate data/log files under %LOCALAPPDATA%\Momentum\Restore and runs DBCC CHECKDB. It does not switch the live API to the restored database. Verify account sign-in and expected entries against the isolated database before any deliberate cutover. Stop the API, take a fresh backup, and explicitly set ConnectionStrings__Momentum to the reviewed database if recovery is required. Restored account credentials and historical security stamps are from backup time: reset passwords/revoke sessions before reopening restored service.

Repeat a restore drill after changes to backup/key management and periodically while using the app. The automated test script restores a synthetic backup, signs in using restored credentials and verifies a journal record. VERIFYONLY alone is not treated as a restore test.

## Verification

~~~powershell
dotnet build apps/api
npm --prefix apps/web run build
npm --prefix apps/web test
pwsh -File scripts/test-api.ps1
~~~

The API script creates unique synthetic test and restore databases, random test accounts and in-memory passwords. It manages its own test server on port 5100 and stops it afterward. It checks anonymous denial, CSRF, account isolation, same-date independent records, concurrency, validation, password changes, recovery, session revocation and restored data. It retains synthetic databases for inspection; no private records are used. It requires the built API, LocalDB, an available test port and Windows DPAPI.

## Release gates still open

- Select hosting and configure HTTPS/same-origin routing, managed secrets and persistent hosted key protection.
- Replace LocalDB with hosted SQL Server/Azure SQL and configure least-privilege database access.
- Establish off-device backups, retention, monitoring and a disaster-recovery drill independent of this laptop.
- Resolve dependency advisories and complete production configuration/security review.
- Test the approved UI on actual phones/tablets, Safari, keyboard and screen-reader flows.
- Implement and validate remaining PRD data export/deletion and privacy requirements before calling the full MVP complete.
