import { createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from 'node:crypto';
import { OAuth2Client, CodeChallengeMethod } from 'google-auth-library';
import { parse, serialize } from 'cookie';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { appendCookie, sessionClient } from './supabase.ts';
import { channelWorkspaces, isChannelId } from '../shared/channels.ts';

export class YouTubeError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}
export const youtubeScopes = ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/yt-analytics.readonly'];
export function youtubeConfig(env = process.env) {
  const { YOUTUBE_CLIENT_ID: id, YOUTUBE_CLIENT_SECRET: secret, YOUTUBE_TOKEN_KEY: key } = env;
  if (!id || !secret || !key || !/^[a-f0-9]{64}$/i.test(key)) return null;
  return { id, secret, key };
}
export function seal(value: unknown, key: string, owner: string) {
  const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv);
  cipher.setAAD(Buffer.from(owner));
  const content = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString('base64url');
}
export function unseal<T>(value: string, key: string, owner: string): T {
  const bytes = Buffer.from(value, 'base64url');
  const cipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), bytes.subarray(0, 12));
  cipher.setAAD(Buffer.from(owner)); cipher.setAuthTag(bytes.subarray(12, 28));
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString('utf8')) as T;
}
export function reportDates(days: number, now = new Date()) {
  if (![28, 90, 365].includes(days)) throw new YouTubeError(400, 'Choose 28, 90 or 365 days.');
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - days + 1);
  return { start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10) };
}
const failure = () => new YouTubeError(503, 'YouTube could not be reached. Check your connection or reconnect the channel.');
type Tokens = { access_token?: string | null; refresh_token?: string | null; expiry_date?: number | null; scope?: string };
type Pending = { state: string; verifier: string; slot: string; expires: number };
// Bounded, short-lived server memory only; never shared across owners or slots.
const reports = new Map<string, {expires:number; data:unknown}>();

/** All calls run after the app session and revocation check. No Google token reaches the browser. */
export async function youtubeRoute(req: IncomingMessage, res: ServerResponse, path: string, url: URL,
  db: ReturnType<typeof sessionClient>, owner: string, origin: string, readBody: () => Promise<Record<string, unknown>>) {
  const config = youtubeConfig();
  if (!config) {
    if (path === '/api/youtube' && req.method === 'GET') return { configured: false, connections: [] };
    throw new YouTubeError(503, 'YouTube connection setup is pending.');
  }
  const secure = origin.startsWith('https:'), cookieName = secure ? '__Host-Momentum.YouTube' : 'Momentum.YouTube';
  const oauth = new OAuth2Client(config.id, config.secret, origin + '/api/youtube/callback');
  const cookie = (value: string, maxAge: number) => appendCookie(res, serialize(cookieName, value,
    { path: '/', httpOnly: true, secure, sameSite: 'lax', maxAge }));
  if (path === '/api/youtube' && req.method === 'GET') {
    const result = await db.from('youtube_connections').select('slot,channel_id,title,connected_at').eq('owner_id', owner);
    if (result.error) throw new YouTubeError(503, 'YouTube database setup is pending.');
    return { configured: true, connections: result.data };
  }
  if (path === '/api/youtube/connect' && req.method === 'POST') {
    const input = await readBody();
    if (!isChannelId(input.slot)) throw new YouTubeError(400, 'Choose a channel workspace.');
    const state = randomBytes(32).toString('hex');
    const { codeVerifier, codeChallenge } = await oauth.generateCodeVerifierAsync();
    cookie(seal({ state, verifier: codeVerifier, slot: input.slot, expires: Date.now() + 600000 }, config.key, owner + ':oauth'), 600);
    return { url: oauth.generateAuthUrl({ access_type: 'offline', prompt: 'consent', state, scope: youtubeScopes,
      code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256 }) };
  }
  if (path === '/api/youtube/callback' && req.method === 'GET') {
    const encrypted = parse(req.headers.cookie ?? '')[cookieName];
    cookie('', 0);
    try {
      const pending = unseal<Pending>(encrypted ?? '', config.key, owner + ':oauth');
      const state = url.searchParams.get('state') ?? '', code = url.searchParams.get('code');
      if (pending.expires < Date.now() || !isChannelId(pending.slot) || !/^[a-f0-9]{64}$/.test(state) ||
        !timingSafeEqual(Buffer.from(pending.state), Buffer.from(state)) || !code || code.length > 4096) throw Error();
      const result = await oauth.getToken({ code, codeVerifier: pending.verifier });
      const tokens = result.tokens;
      if (!tokens.refresh_token || !youtubeScopes.every(scope => tokens.scope?.split(' ').includes(scope))) throw Error();
      oauth.setCredentials(tokens);
      const channel = await oauth.request<{items?: {id: string; snippet: {title: string}}[]}>({
        url: 'https://www.googleapis.com/youtube/v3/channels', params: {part:'snippet', mine:true}, timeout:15000, retry:false });
      const item = channel.data.items?.[0];
      if (!item?.id || !item.snippet?.title) throw Error();
      const saved = await db.from('youtube_connections').upsert({ owner_id:owner, slot:pending.slot, channel_id:item.id,
        title:item.snippet.title.slice(0,200), token_cipher:seal(tokens, config.key, owner + ':' + pending.slot), connected_at:new Date().toISOString() });
      if (saved.error) throw Error();
      const workspace = channelWorkspaces.find(channel => channel.id === pending.slot)!;
      res.statusCode = 303; res.setHeader('Location', '/' + workspace.path + '?youtube=connected'); res.end(); return;
    } catch {
      res.statusCode = 303; res.setHeader('Location', '/settings?youtube=failed'); res.end(); return;
    }
  }
  const match = /^\/api\/youtube\/([^/]+)(\/disconnect)?$/.exec(path);
  if (!match || !isChannelId(match[1])) throw new YouTubeError(404, 'Not found.');
  const slot = match[1];
  const stored = await db.from('youtube_connections').select('channel_id,title,token_cipher').eq('owner_id', owner).eq('slot', slot).maybeSingle();
  if (stored.error) throw failure();
  if (!stored.data) throw new YouTubeError(404, 'Connect this channel first.');
  const connection = stored.data;
  if (match[2] && req.method === 'POST') {
    // Disconnect deletes our stored credentials. Google account permissions can
    // also be removed in Google Account > Third-party connections.
    const removed = await db.from('youtube_connections').delete().eq('owner_id', owner).eq('slot', slot);
    if (removed.error) throw failure();
    for (const key of reports.keys()) if(key.startsWith(owner + ':' + slot + ':')) reports.delete(key);
    return { disconnected:true };
  }
  if (match[2] || req.method !== 'GET') throw new YouTubeError(404, 'Not found.');
  const range = reportDates(Number(url.searchParams.get('days') ?? 28));
  const cacheKey = owner + ':' + slot + ':' + connection.channel_id + ':' + range.start + ':' + range.end;
  const cached = reports.get(cacheKey);
  if(cached && cached.expires > Date.now()) return cached.data;
  try {
    const tokens = unseal<Tokens>(stored.data.token_cipher, config.key, owner + ':' + slot);
    oauth.setCredentials(tokens);
    // Preserve refreshed credentials even after the next Vercel function starts.
    await oauth.getAccessToken();
    const current = oauth.credentials;
    if (current.access_token !== tokens.access_token || current.expiry_date !== tokens.expiry_date) {
      const saved = await db.from('youtube_connections').update({token_cipher:seal({...tokens,...current}, config.key, owner + ':' + slot)})
        .eq('owner_id', owner).eq('slot', slot);
      if (saved.error) throw Error();
    }
    const [channel, analytics] = await Promise.all([
      oauth.request<{items?: {id:string; statistics: {viewCount?:string;subscriberCount?:string;videoCount?:string;hiddenSubscriberCount?:boolean}}[]}>({
        url:'https://www.googleapis.com/youtube/v3/channels', params:{part:'statistics',mine:true},timeout:15000,retry:false}),
      oauth.request<{columnHeaders?: {name:string}[];rows?: (string|number)[][]}>({url:'https://youtubeanalytics.googleapis.com/v2/reports',
        params:{ids:'channel==' + stored.data.channel_id,startDate:range.start,endDate:range.end,dimensions:'day',
          metrics:'views,estimatedMinutesWatched,subscribersGained,subscribersLost',sort:'day'},timeout:15000,retry:false})
    ]);
    const item = channel.data.items?.find(item => item.id === connection.channel_id);
    if (!item) throw Error();
    const names = analytics.data.columnHeaders?.map(header => header.name) ?? [];
    const rows = (analytics.data.rows ?? []).map(row => Object.fromEntries(names.map((name,i) => [name,row[i]])));
    const data = { slot, title:stored.data.title, channelId:item.id, range, fetchedAt:new Date().toISOString(),
      totals:{views:item.statistics.viewCount ?? null,subscribers:item.statistics.hiddenSubscriberCount ? null : item.statistics.subscriberCount ?? null,uploads:item.statistics.videoCount ?? null},rows };
    if(reports.size >= 100) reports.delete(reports.keys().next().value!);
    reports.set(cacheKey,{expires:Date.now()+300000,data});
    return data;
  } catch { throw failure(); }
}
