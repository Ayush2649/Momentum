import { randomBytes, timingSafeEqual } from 'node:crypto';
import { parse, serialize } from 'cookie';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appendCookie, configuration, passwordClient, sessionClient } from './supabase.ts';
import { validDate, validEmail, validJournal, validPassword } from './validation.ts';
import { youtubeRoute, YouTubeError } from './youtube.ts';

class RequestError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

async function body(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new RequestError(415, 'Send JSON data.');
  // Vercel may have already parsed the request body.
  const provided = (req as IncomingMessage & { body?: unknown }).body;
  let raw = '';
  if (provided !== undefined) raw = typeof provided === 'string' ? provided : JSON.stringify(provided);
  else {
    const chunks: Buffer[] = [];
    let length = 0;
    for await (const chunk of req) {
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      length += bytes.length;
      if (length > 512000) throw new RequestError(413, 'Entry is too large.');
      chunks.push(bytes);
    }
    raw = Buffer.concat(chunks).toString('utf8');
  }
  if (Buffer.byteLength(raw) > 512000) throw new RequestError(413, 'Entry is too large.');
  try {
    const result: unknown = JSON.parse(raw);
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw Error();
    return result as Record<string, unknown>;
  } catch { throw new RequestError(400, 'Invalid request.'); }
}

function json(res: ServerResponse, status: number, data?: unknown) {
  res.statusCode = status;
  if (status === 204) { res.end(); return; }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data ?? {}));
}

function redirect(res: ServerResponse, path: string) {
  res.statusCode = 303; res.setHeader('Location', path); res.end();
}

const dependencies = { configuration, sessionClient, passwordClient };
export function createHandler(deps = dependencies) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Vary', 'Cookie');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    try {
      let config;
      try { config = deps.configuration(); }
      catch { json(res, 503, { message: 'Hosting setup is incomplete. Configure the Supabase project and application URL.' }); return; }
      const url = new URL(req.url ?? '/', config.origin);
      const route = url.searchParams.get('route');
      const path = route !== null ? '/api/' + route : url.pathname;
      const method = req.method ?? 'GET';
      const csrfName = config.secure ? '__Host-Momentum.Csrf' : 'Momentum.Csrf';
      const csrfCookie = parse(req.headers.cookie ?? '')[csrfName];
      if (!['GET', 'HEAD'].includes(method)) {
        const sent = req.headers['x-csrf-token'];
        if (req.headers.origin !== config.origin || typeof sent !== 'string' ||
            !csrfCookie || !/^[a-f0-9]{64}$/.test(sent) || sent.length !== csrfCookie.length ||
            !timingSafeEqual(Buffer.from(sent), Buffer.from(csrfCookie))) {
          json(res, 403, { message: 'Refresh your session and retry.' }); return;
        }
      }
      if (path === '/api/health' && method === 'GET') { json(res, 200, { status: 'ok', mode: 'supabase' }); return; }
      if (path === '/api/auth/csrf' && method === 'GET') {
        const token = csrfCookie && /^[a-f0-9]{64}$/.test(csrfCookie) ? csrfCookie : randomBytes(32).toString('hex');
        appendCookie(res, serialize(csrfName, token, { path: '/', httpOnly: true, secure: config.secure, sameSite: 'strict', maxAge: 28800 }));
        json(res, 200, { token }); return;
      }
      const client = deps.sessionClient(req, res, config);
      if (path === '/api/auth/callback' && method === 'GET') {
        const code = url.searchParams.get('code');
        if (!code || code.length > 2048) { redirect(res, '/login?confirmation=failed'); return; }
        const { error } = await client.auth.exchangeCodeForSession(code);
        redirect(res, error ? '/login?confirmation=failed' : url.searchParams.get('next') === 'reset' ? '/reset-password' : '/overview'); return;
      }
      if (path === '/api/auth/register' && method === 'POST') {
        const input = await body(req);
        const email = typeof input.email === 'string' ? input.email.trim() : '';
        if (!validEmail(email) || !validPassword(input.password)) throw new RequestError(400, 'Use a valid email and a password between 12 and 256 characters.');
        const { data, error } = await client.auth.signUp({ email, password: input.password,
          options: { emailRedirectTo: config.origin + '/api/auth/callback' } });
        if (error) throw new RequestError(error.status === 429 ? 429 : 400, 'Unable to create this account. Check your details or try again later.');
        json(res, 201, { confirmationRequired: !data.session }); return;
      }
      if (path === '/api/auth/login' && method === 'POST') {
        const input = await body(req);
        const email = typeof input.email === 'string' ? input.email.trim() : '';
        if (!validEmail(email) || !validPassword(input.password, 1)) throw new RequestError(400, 'Enter your email and password.');
        const { error } = await client.auth.signInWithPassword({ email, password: input.password });
        if (error) throw new RequestError(error.status === 429 ? 429 : 401, 'Unable to sign in. Check your details and confirm your email.');
        json(res, 200, { email }); return;
      }
      if (path === '/api/auth/recover' && method === 'POST') {
        const input = await body(req);
        if (!validEmail(input.email)) throw new RequestError(400, 'Enter a valid email.');
        const { error } = await client.auth.resetPasswordForEmail(input.email, { redirectTo: config.origin + '/api/auth/callback?next=reset' });
        if (error && error.status === 429) throw new RequestError(429, 'Please wait before requesting another email.');
        if (error && (error.status ?? 500) >= 500) throw new RequestError(503, 'Email delivery is temporarily unavailable. Please retry.');
        json(res, 200, { message: 'If this account exists, a recovery email has been requested. Open it in this browser.' }); return;
      }
      const { data: { user }, error: userError } = await client.auth.getUser();
      if (userError || !user) { json(res, 401, { message: 'Sign in to continue.' }); return; }
      const active = await client.rpc('momentum_session_active');
      if (active.error) throw new RequestError(503, 'The database is not ready. Please retry after setup.');
      if (!active.data) { json(res, 401, { message: 'Your session ended. Sign in again.' }); return; }
      if (path === '/api/auth/me' && method === 'GET') { json(res, 200, { email: user.email }); return; }
      if (path === '/api/youtube' || path.startsWith('/api/youtube/')) {
        const result = await youtubeRoute(req, res, path, url, client, user.id, config.origin, () => body(req));
        if (!res.writableEnded) json(res, 200, result);
        return;
      }
      if (['/api/auth/logout', '/api/auth/revoke-sessions'].includes(path) && method === 'POST') {
        const { error } = await client.auth.signOut({ scope: path.endsWith('revoke-sessions') ? 'global' : 'local' });
        if (error) throw new RequestError(503, 'Sign-out failed. Please retry.');
        json(res, 204); return;
      }
      if (['/api/auth/password', '/api/auth/reset-password'].includes(path) && method === 'POST') {
        const input = await body(req);
        if (!validPassword(input.newPassword)) throw new RequestError(400, 'Use a password between 12 and 256 characters.');
        if (path === '/api/auth/password') {
          if (!validPassword(input.currentPassword, 1) || !user.email) throw new RequestError(400, 'Enter your current password.');
          const verifier = deps.passwordClient(config);
          const checked = await verifier.auth.signInWithPassword({ email: user.email, password: input.currentPassword });
          if (checked.error) throw new RequestError(400, 'Your current password could not be verified.');
          await verifier.auth.signOut({ scope: 'local' });
        }
        const { error } = await client.auth.updateUser({ password: input.newPassword });
        if (error) throw new RequestError(400, 'Password change failed. Try a different passphrase or request a new recovery email.');
        const signedOut = await client.auth.signOut({ scope: 'global' });
        if (signedOut.error) throw new RequestError(503, 'Password changed. Please sign out all devices from account settings.');
        json(res, 204); return;
      }
      const year = /^\/api\/days\/(\d{4})$/.exec(path);
      if (year && method === 'GET') {
        const value = Number(year[1]);
        if (value < 1900 || value > 2200) throw new RequestError(400, 'Invalid year.');
        const result = await client.from('days').select('date,rest,module,reflection,version')
          .gte('date', `${value}-01-01`).lte('date', `${value}-12-31`).order('date');
        if (result.error) throw new RequestError(503, 'Could not load your journal. Please retry.');
        json(res, 200, result.data); return;
      }
      const date = /^\/api\/days\/([^/]+)$/.exec(path);
      if (date && method === 'PUT') {
        const input = await body(req);
        if (!validDate(date[1]) || !validJournal(input)) throw new RequestError(400, 'Check the date and reflection fields.');
        const result = await client.rpc('save_day', { p_date: date[1], p_rest: input.rest, p_module: input.module,
          p_reflection: input.reflection, p_version: input.version, p_timezone: input.timezone });
        if (result.error) {
          const code = result.error.code;
          throw new RequestError(code === '40001' || code === '23505' ? 409 : code === '22023' || code === '23514' ? 400 : code === '42501' ? 401 : 503,
            code === '40001' ? 'This entry changed elsewhere. Copy your draft before reloading.' : 'Could not save this entry. Your draft is still here.');
        }
        const saved = Array.isArray(result.data) ? result.data[0] : result.data;
        if (!saved) throw new RequestError(503, 'No save confirmation was returned. Keep your draft and retry.');
        json(res, 200, saved); return;
      }
      json(res, 404, { message: 'Not found.' });
    } catch (error) {
      // Never log credentials, cookies, request bodies or provider responses.
      json(res, error instanceof RequestError || error instanceof YouTubeError ? error.status : 503,
        { message: error instanceof RequestError || error instanceof YouTubeError ? error.message : 'The service is temporarily unavailable. Your draft has not been discarded.' });
    }
  };
}
