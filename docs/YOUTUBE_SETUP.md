# YouTube connection setup

Momentum uses Google OAuth for channel statistics and private YouTube Analytics reports. An API key alone cannot provide private reports. This release requests only `youtube.readonly` and `yt-analytics.readonly`: views, watch time and subscriber movement. Revenue, uploads, edits and deletions are outside this release.

## Cloud setup

1. In a Google Cloud project, enable **YouTube Data API v3** and **YouTube Analytics API**.
2. Configure the Google Auth Platform app as Momentum. During testing, allow only the Google accounts managing your channels as test users. Review Google's publishing/verification requirements before opening this integration to other people. Testing-mode grants can expire and require reconnection.
3. Create an OAuth client of type **Web application**. Authorized redirect URI: `https://momentum-ayush.vercel.app/api/youtube/callback`. Local development requires its own exact callback origin.
4. On an existing journal database, apply the YouTube migration `supabase/migrations/202612060001_youtube.sql`, then `supabase/migrations/202612060002_teleotales.sql`, if each has not already been applied. Do not rerun the initial journal migration. The new table enforces owner and active-session checks for every operation.
5. In Vercel's Production environment, add `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_TOKEN_KEY`. The token key must be a cryptographically random 32-byte value encoded as 64 hex characters. Generate it privately, save it in a password manager and Vercel, and keep it out of chat/Git/logs. Do not use the OAuth client secret as the encryption key.
6. Redeploy. The dashboard shows Connect with Google once all three settings are valid and the database is ready. Connect each workspace separately and select the correct YouTube channel or Brand Account. Verify the returned channel name before relying on its reports.

API keys and browser-side Google tokens are not needed for this integration. Never put Google client secrets or token-encryption keys in Angular environment files. Preview deployments need their own origin/callback/client configuration; arbitrary callback URLs are not supported.

## Data and recovery

Refresh/access tokens are encrypted with AES-256-GCM, with account and workspace authenticated as additional data. They are stored in the owner-scoped Supabase table. The key lives only on the server; losing or rotating it without re-encryption requires reconnecting channels. Retain a protected key backup separately from database backups. No service-role key is used.

Disconnect removes Momentum's stored connection and clears its warm-server report cache. To revoke Google's underlying grant too, remove Momentum in Google Account > Third-party connections. Revoking a shared Google grant may affect all three channel workspaces. No background polling or automatic video changes are performed.

Reports are fetched on demand and cached in bounded server memory for up to five minutes per owner/channel/period. Cache is checked only after the app session and database connection ownership checks. Cold instances can fetch again, so use Google quotas/alerts to monitor usage. UI/API responses are private/no-store. No analytics data is kept in localStorage.

Daily reports request the last 28, 90 or 365 completed UTC calendar dates. YouTube's reporting timezone and processing schedule govern the actual rows returned. Missing dates remain chart gaps, never invented zeroes. Period summaries sum only returned rows; empty reports say Not reported. Public subscriber counts are rounded or hidden by YouTube. Views across video formats should be interpreted using YouTube's current definitions.

## Release checks still required with Google access

- Complete consent, select the intended channel, and compare the channel name and daily rows with YouTube Studio for the same reporting dates.
- Verify all three channel workspaces, declined consent, expired state, expired/revoked grant, insufficient scopes and quota/API outages.
- Verify refresh after an access token expires and that secrets never appear in browser storage, network responses, errors or logs.
- Disconnect/reconnect, verify cross-account isolation on the hosted database, and test encrypted connection recovery with a separately protected encryption key.

Local tests cover encryption/tamper/owner binding, state/PKCE generation and rejection, session access, and actual Postgres ownership rules. They do not certify live Google consent, data accuracy or refresh-token delivery.

References: [Google web-server OAuth](https://developers.google.com/identity/protocols/oauth2/web-server), [YouTube channel reports](https://developers.google.com/youtube/analytics/channel_reports), [channel statistics](https://developers.google.com/youtube/data/reference/rest/v3/channels).

## Three channels and identity compatibility
Bit by Bit, Teleorithm and TeleoTales share the existing Google client, callback and read-only scopes, with separate owner/slot connections. Teleorithm retains storage ID teliorhythm for encryption/history compatibility; /teleorithm is canonical and /teliorhythm redirects. TeleoTales uses teleotales. After the initial two migrations, apply 202612060002_teleotales.sql only if not already applied. It expands journal/connection validation without rewriting data. Hosted migration applied on 6 December 2026. Do not rotate keys or duplicate Google clients when adding a workspace.
