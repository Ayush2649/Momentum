import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { parse, serialize } from 'cookie';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface Config { url: string; key: string; origin: string; secure: boolean }

export function configuration(env = process.env): Config {
  const origin = new URL(env.APP_ORIGIN ?? '');
  const url = new URL(env.SUPABASE_URL ?? '');
  const key = env.SUPABASE_PUBLISHABLE_KEY ?? '';
  const local = ['localhost', '127.0.0.1'].includes(origin.hostname);
  if (origin.origin !== env.APP_ORIGIN || origin.username || origin.password ||
      (origin.protocol !== 'https:' && (!local || !!env.VERCEL)) ||
      url.protocol !== 'https:' || !key || key.startsWith('sb_secret_')) throw Error('Invalid hosting configuration');
  if (key.split('.').length === 3) {
    const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
    if (payload.role !== 'anon') throw Error('Only a publishable or anon key is allowed');
  } else if (!key.startsWith('sb_publishable_')) throw Error('Invalid publishable key');
  return { url: url.origin, key, origin: origin.origin, secure: origin.protocol === 'https:' };
}

export function appendCookie(res: ServerResponse, cookie: string) {
  const previous = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', [...(Array.isArray(previous) ? previous.map(String) : previous ? [String(previous)] : []), cookie]);
}

export function sessionClient(req: IncomingMessage, res: ServerResponse, config: Config) {
  const jar = new Map(Object.entries(parse(req.headers.cookie ?? '')).filter((pair): pair is [string, string] => typeof pair[1] === 'string'));
  return createServerClient(config.url, config.key, {
    cookieOptions: { path: '/', httpOnly: true, secure: config.secure, sameSite: 'lax' },
    cookies: {
      getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
      setAll: cookies => {
        for (const { name, value, options } of cookies) {
          jar.set(name, value);
          appendCookie(res, serialize(name, value, { ...options, path: '/', httpOnly: true, secure: config.secure, sameSite: 'lax' }));
        }
      },
    },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
  });
}

export function passwordClient(config: Config) {
  return createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
  });
}
