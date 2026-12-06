import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createHandler } from '../../server/handler.ts';
import { configuration } from '../../server/supabase.ts';
import type { sessionClient, passwordClient } from '../../server/supabase.ts';
import { validDate, validJournal } from '../../server/validation.ts';

test('configuration rejects insecure hosted origins and privileged keys', () => {
  const env = { APP_ORIGIN:'https://momentum.example', SUPABASE_URL:'https://test.supabase.co', SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test' };
  assert.equal(configuration(env).secure, true);
  assert.throws(() => configuration({...env, APP_ORIGIN:'http://momentum.example'}));
  assert.throws(() => configuration({...env, APP_ORIGIN:'https://momentum.example/path'}));
  assert.throws(() => configuration({...env, SUPABASE_PUBLISHABLE_KEY:'sb_secret_private'}));
  assert.throws(() => configuration({...env, SUPABASE_PUBLISHABLE_KEY:'e30.'+Buffer.from('{"role":"service_role"}').toString('base64url')+'.signature'}));
  assert.throws(() => configuration({...env, APP_ORIGIN:'http://localhost:4200', VERCEL:'1'}));
});

test('request validation rejects rollover dates and invalid data', () => {
  assert.equal(validDate('2000-02-29'), true);
  for (const date of ['2100-02-29','2000-02-30','2000-13-01','1899-01-01','2201-01-01','2026-1-1']) assert.equal(validDate(date), false);
  const day={rest:false,module:'personal',reflection:Array(8).fill(''),version:0,timezone:'UTC'};
  assert.equal(validJournal(day), true);
  for (const value of [null, {...day, rest:'false'}, {...day,version:-1}, {...day,version:1.5}, {...day,timezone:null}, {...day,reflection:[null,...Array(7).fill('')]}, {...day,reflection:Array(8).fill('x'.repeat(10001))}]) assert.equal(validJournal(value), false);
});

test('Vercel HTTP contract, CSRF, auth and save failures', async t => {
  let authenticated = false;
  let active = true;
  let providerError: {code:string;status?:number} | null = null;
  let confirmation = true;
  let lastArguments: unknown;
  let signOutScope = '';
  const query = { select:()=>query, gte:()=>query, lte:()=>query,
    order:async()=>({data:[],error:providerError}) };
  const client = {
    auth: {
      getUser:async()=>({data:{user:authenticated ? {id:'synthetic-user',email:'test@example.invalid'} : null},error:null}),
      signUp:async()=>({data:{session:confirmation ? null : {}},error:providerError}),
      signInWithPassword:async()=>({data:{},error:providerError}),
      exchangeCodeForSession:async()=>({error:providerError}),
      resetPasswordForEmail:async()=>({error:providerError}),
      updateUser:async()=>({error:providerError}),
      signOut:async(options:{scope:string})=>{signOutScope=options.scope;return {error:providerError};},
    },
    rpc:async(name:string,args:unknown)=> {
      lastArguments=args;
      if(name==='momentum_session_active')return {data:active,error:null};
      return {data:[{date:'2000-02-29',rest:false,module:'personal',reflection:['Saved',...Array(7).fill('')],version:1}],error:providerError};
    },
    from:()=>query,
  };
  const origin='https://momentum.example';
  const server=createServer(createHandler({
    configuration:()=>({url:'https://test.supabase.co',key:'sb_publishable_test',origin,secure:true}),
    sessionClient:()=>client as unknown as ReturnType<typeof sessionClient>,
    passwordClient:()=>client as unknown as ReturnType<typeof passwordClient>,
  }));
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+(server.address() as AddressInfo).port;
  let token=''; let cookie='';
  async function request(path:string, method='GET', body?:unknown, overrides:Record<string,string>={}) {
    return fetch(base+path,{method,redirect:'manual',headers:{origin,'content-type':'application/json',cookie,'x-csrf-token':token,...overrides},
      body:body===undefined?undefined:JSON.stringify(body)});
  }
  try {
    await t.test('CSRF tokens use secure HttpOnly host cookies and no-store',async()=>{
      const response=await request('/api/auth/csrf'); assert.equal(response.status,200);
      token=(await response.json()).token;
      cookie=response.headers.get('set-cookie')!.split(';')[0];
      assert.match(cookie,/^__Host-Momentum.Csrf=/); assert.match(response.headers.get('set-cookie')!,/HttpOnly/);
      assert.match(response.headers.get('set-cookie')!,/Secure/); assert.match(response.headers.get('cache-control')!,/no-store/);
    });
    await t.test('missing CSRF and foreign origins are denied before auth',async()=>{
      assert.equal((await request('/api/auth/login','POST',{}, {'x-csrf-token':''})).status,403);
      assert.equal((await request('/api/auth/login','POST',{}, {origin:'https://attacker.example'})).status,403);
    });
    await t.test('anonymous reads denied',async()=>{
      assert.equal((await request('/api/days/2000')).status,401);
      assert.equal((await request('/api/youtube')).status,401);
      assert.equal((await request('/api/youtube/callback?state=bad')).status,401);
    });
    await t.test('signup validates and exposes email-confirmation state',async()=>{
      assert.equal((await request('/api/auth/register','POST',{email:'bad',password:'short'})).status,400);
      const response=await request('/api/auth/register','POST',{email:'test@example.invalid',password:'long-test-passphrase'});
      assert.equal(response.status,201); assert.equal((await response.json()).confirmationRequired,true);
      confirmation=false;
      assert.equal((await (await request('/api/auth/register','POST',{email:'test@example.invalid',password:'long-test-passphrase'})).json()).confirmationRequired,false);
    });
    await t.test('login and provider rate-limit errors remain generic',async()=>{
      providerError={code:'invalid',status:401};
      assert.equal((await request('/api/auth/login','POST',{email:'test@example.invalid',password:'incorrect'})).status,401);
      providerError={code:'rate',status:429};
      assert.equal((await request('/api/auth/login','POST',{email:'test@example.invalid',password:'incorrect'})).status,429);
      providerError=null;
    });
    await t.test('email callback redirects only to fixed local destinations',async()=>{
      const response=await request('/api/auth/callback?code=synthetic&next=https://attacker.example');
      assert.equal(response.headers.get('location'),'/overview');
      assert.equal((await request('/api/auth/callback?code=synthetic&next=reset')).headers.get('location'),'/reset-password');
      assert.equal((await request('/api/auth/callback')).headers.get('location'),'/login?confirmation=failed');
    });
    await t.test('recovery response does not reveal account existence',async()=>{
      const response=await request('/api/auth/recover','POST',{email:'test@example.invalid'});
      assert.equal(response.status,200); assert.match((await response.json()).message,/If this account exists/);
    });
    authenticated=true;
    await t.test('session validation checks database revocation',async()=>{
      assert.equal((await request('/api/auth/me')).status,200);
      active=false; assert.equal((await request('/api/auth/me')).status,401);active=true;
    });
    await t.test('validates reads and accepts Vercel rewritten paths',async()=>{
      assert.equal((await request('/api/days/1899')).status,400);
      assert.deepEqual(await (await request('/api?route=days/2000')).json(),[]);
    });
    const day={rest:false,module:'personal',reflection:Array(8).fill(''),version:0,timezone:'UTC',ownerId:'forged'};
    await t.test('save ignores client owner and returns confirmed version',async()=>{
      const response=await request('/api/days/2000-02-29','PUT',day);
      assert.equal(response.status,200);assert.equal((await response.json()).version,1);
      assert.equal(JSON.stringify(lastArguments).includes('forged'),false);
    });
    await t.test('save validates malformed dates, oversized text and version',async()=>{
      assert.equal((await request('/api/days/2000-02-30','PUT',day)).status,400);
      assert.equal((await request('/api/days/2000-02-29','PUT',{...day,version:-1})).status,400);
      assert.equal((await request('/api/days/2000-02-29','PUT',{...day,reflection:Array(8).fill('x'.repeat(10001))})).status,400);
    });
    await t.test('conflicts, validation and outages never acknowledge a save',async()=>{
      for(const [code,status] of [['40001',409],['22023',400],['42501',401],['XX000',503]] as const){
        providerError={code};const response=await request('/api/days/2000-02-29','PUT',day);
        assert.equal(response.status,status);assert.equal((await response.json()).version,undefined);
      }providerError=null;
    });
    await t.test('signout uses local and global scopes correctly',async()=>{
      assert.equal((await request('/api/auth/logout','POST')).status,204);assert.equal(signOutScope,'local');
      assert.equal((await request('/api/auth/revoke-sessions','POST')).status,204);assert.equal(signOutScope,'global');
    });
    await t.test('password change validates and revokes sessions',async()=>{
      assert.equal((await request('/api/auth/password','POST',{currentPassword:'current-password',newPassword:'short'})).status,400);
      assert.equal((await request('/api/auth/password','POST',{currentPassword:'current-password',newPassword:'long-new-passphrase'})).status,204);
      assert.equal(signOutScope,'global');
    });
  } finally { server.closeAllConnections(); await new Promise<void>(resolve=>server.close(()=>resolve())); }
});
