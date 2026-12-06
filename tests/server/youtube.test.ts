import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seal, unseal, reportDates, youtubeConfig, youtubeScopes, youtubeRoute } from '../../server/youtube.ts';
import { parse } from 'cookie';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { sessionClient } from '../../server/supabase.ts';
import { channelWorkspaces, reflectionAreaLabel } from '../../shared/channels.ts';
import { validJournal } from '../../server/validation.ts';

test('YouTube credentials are encrypted, tamper-evident and bound to the account and slot',()=>{
  const key='a'.repeat(64), token={refresh_token:'synthetic-token'};
  const encrypted=seal(token,key,'owner-a:bit-by-bit');
  assert.deepEqual(unseal(encrypted,key,'owner-a:bit-by-bit'),token);
  assert.ok(!encrypted.includes('synthetic-token'));
  assert.notEqual(seal(token,key,'owner-a:bit-by-bit'),encrypted);
  assert.throws(()=>unseal(encrypted,key,'owner-b:bit-by-bit'));
  assert.throws(()=>unseal(encrypted,key,'owner-a:teliorhythm'));
  assert.throws(()=>unseal(encrypted,key,'owner-a:teleotales'));
  assert.throws(()=>unseal(encrypted,'b'.repeat(64),'owner-a:bit-by-bit'));
  assert.throws(()=>unseal(encrypted.slice(0,-4)+'aaaa',key,'owner-a:bit-by-bit'));
});

test('Teleorithm keeps its encrypted-storage identity and TeleoTales supports journals and independent OAuth', async () => {
  assert.equal(channelWorkspaces.find(channel => channel.label === 'Teleorithm')?.id, 'teliorhythm');
  assert.equal(channelWorkspaces.find(channel => channel.id === 'teliorhythm')?.path, 'teleorithm');
  assert.equal(reflectionAreaLabel('teliorhythm'), 'Teleorithm');
  const names = ['YOUTUBE_CLIENT_ID','YOUTUBE_CLIENT_SECRET','YOUTUBE_TOKEN_KEY'] as const;
  const before = {...process.env};
  Object.assign(process.env, {YOUTUBE_CLIENT_ID:'synthetic-client',YOUTUBE_CLIENT_SECRET:'synthetic-secret',YOUTUBE_TOKEN_KEY:'a'.repeat(64)});
  try {
    for (const slot of ['bit-by-bit','teliorhythm','teleotales']) {
      assert.equal(validJournal({module:slot,rest:false,reflection:Array(8).fill(''),version:0,timezone:'UTC'}), true);
      const headers = new Map<string,unknown>();
      const response = {setHeader:(name:string,value:unknown)=>headers.set(name,value),getHeader:(name:string)=>headers.get(name)} as unknown as ServerResponse;
      const origin = 'https://momentum.example';
      const result = await youtubeRoute({method:'POST',headers:{}} as IncomingMessage, response, '/api/youtube/connect', new URL(origin), {} as ReturnType<typeof sessionClient>, 'owner', origin, async()=>({slot})) as {url:string};
      const cookie = (headers.get('Set-Cookie') as string[])[0];
      const pending = unseal<{slot:string}>(parse(cookie.split(';')[0])['__Host-Momentum.YouTube']!, 'a'.repeat(64), 'owner:oauth');
      assert.equal(pending.slot, slot);
      assert.equal(new URL(result.url).searchParams.get('redirect_uri'), origin+'/api/youtube/callback');
    }
    assert.equal(validJournal({module:'unknown',rest:false,reflection:Array(8).fill(''),version:0,timezone:'UTC'}), false);
  } finally {
    for (const name of names) { if(before[name] === undefined) delete process.env[name]; else process.env[name] = before[name]; }
  }
});
test('YouTube report periods cross leap years and month boundaries without future dates',()=>{
  assert.deepEqual(reportDates(28,new Date('2028-03-01T00:01:00Z')),{start:'2028-02-02',end:'2028-02-29'});
  assert.deepEqual(reportDates(28,new Date('2027-01-01T12:00:00Z')),{start:'2026-12-04',end:'2026-12-31'});
  for(const value of [0,1,27,366,NaN]) assert.throws(()=>reportDates(value));
});
test('Incomplete Google setup stays disabled; requested scopes are read-only',()=>{
  assert.equal(youtubeConfig({}),null);
  assert.equal(youtubeConfig({YOUTUBE_CLIENT_ID:'test',YOUTUBE_CLIENT_SECRET:'test',YOUTUBE_TOKEN_KEY:'short'}),null);
  assert.ok(youtubeScopes.every(scope=>scope.endsWith('.readonly')));
});

test('Google authorization uses PKCE and an account-bound expiring HttpOnly state cookie',async()=>{
  const before={...process.env};
  Object.assign(process.env,{YOUTUBE_CLIENT_ID:'synthetic-client',YOUTUBE_CLIENT_SECRET:'synthetic-secret',YOUTUBE_TOKEN_KEY:'a'.repeat(64)});
  const headers=new Map<string,unknown>();let ended=false;
  const response={statusCode:200,setHeader:(key:string,value:unknown)=>headers.set(key,value),getHeader:(key:string)=>headers.get(key),end:()=>{ended=true;}} as unknown as ServerResponse;
  const db={} as ReturnType<typeof sessionClient>;
  const origin='https://momentum.example';
  try {
    const request={method:'POST',headers:{}} as IncomingMessage;
    await assert.rejects(youtubeRoute(request,response,'/api/youtube/connect',new URL(origin),db,'owner',origin,async()=>({slot:'other'})));
    const result=await youtubeRoute(request,response,'/api/youtube/connect',new URL(origin),db,'owner',origin,async()=>({slot:'bit-by-bit'})) as {url:string};
    const url=new URL(result.url);
    assert.equal(url.origin,'https://accounts.google.com');
    assert.equal(url.searchParams.get('code_challenge_method'),'S256');
    assert.equal(url.searchParams.get('redirect_uri'),origin+'/api/youtube/callback');
    assert.ok(url.searchParams.get('scope')?.includes('yt-analytics.readonly'));
    const cookie=(headers.get('Set-Cookie') as string[])[0];
    for(const flag of ['HttpOnly','Secure','SameSite=Lax','Max-Age=600']) assert.ok(cookie.includes(flag));
    assert.ok(!cookie.includes('synthetic-secret'));
    const value=parse(cookie.split(';')[0])['__Host-Momentum.YouTube']!;
    const pending=unseal<{state:string;verifier:string;slot:string}>(value,'a'.repeat(64),'owner:oauth');
    assert.equal(pending.state,url.searchParams.get('state'));
    assert.ok(pending.verifier.length>=43);
    assert.throws(()=>unseal(value,'a'.repeat(64),'other-owner:oauth'));
    const callback={method:'GET',headers:{cookie:cookie.split(';')[0]}} as IncomingMessage;
    await youtubeRoute(callback,response,'/api/youtube/callback',new URL(origin+'/api/youtube/callback?state='+'b'.repeat(64)+'&code=synthetic'),db,'owner',origin,async()=>({}));
    assert.equal(response.statusCode,303);assert.equal(headers.get('Location'),'/settings?youtube=failed');assert.equal(ended,true);
  } finally {for(const name of ['YOUTUBE_CLIENT_ID','YOUTUBE_CLIENT_SECRET','YOUTUBE_TOKEN_KEY']) {if(before[name]===undefined) delete process.env[name];else process.env[name]=before[name];}}
});
