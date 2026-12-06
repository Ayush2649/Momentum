import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('PostgreSQL migration enforces ownership, concurrency, validation and revoked sessions', async t => {
  const db = new PGlite();
  const a = '11111111-1111-4111-8111-111111111111';
  const b = '22222222-2222-4222-8222-222222222222';
  const sessionA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const sessionB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create table auth.sessions(id uuid primary key, user_id uuid references auth.users(id));
    create function auth.uid() returns uuid language sql stable as $$
      select (nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'sub')::uuid
    $$;
  `);
  await db.exec(`
    create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    grant usage on schema auth to authenticated, anon;
    insert into auth.users values ('${a}'), ('${b}');
    insert into auth.sessions values ('${sessionA}', '${a}'), ('${sessionB}', '${b}');
  `);
  await db.exec(await readFile(new URL('../../supabase/migrations/202612050001_momentum.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/202612060001_youtube.sql', import.meta.url), 'utf8'));
  await db.query("insert into public.youtube_connections(owner_id,slot,channel_id,title,token_cipher) values ($1,'teliorhythm','synthetic-legacy','Synthetic legacy','unchanged-encrypted-payload')", [a]);
  await db.exec(await readFile(new URL('../../supabase/migrations/202612060002_teleotales.sql', import.meta.url), 'utf8'));
  assert.equal((await db.query<{token_cipher:string}>("select token_cipher from public.youtube_connections where slot='teliorhythm'")).rows[0].token_cipher, 'unchanged-encrypted-payload');
  async function asUser(owner = a, session = sessionA) {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: owner, session_id: session })]);
    await db.exec('set role authenticated');
  }
  const blank = Array(8).fill('');
  async function save(date = '2000-02-29', version = 0, reflection = ['Synthetic', ...blank.slice(1)], rest = false, timezone: string | null = 'UTC', module = 'personal') {
    return db.query('select * from public.save_day($1::date,$2,$3,$4::text[],$5,$6)', [date, rest, module, reflection, version, timezone]);
  }
  try {
    await asUser();
    await t.test('creates a versioned entry', async () => {
      const result = await save(); assert.equal((result.rows[0] as {version:number}).version, 1);
    });
    await t.test('stale initial and update versions cannot overwrite', async () => {
      await assert.rejects(save(), { code: '40001' });
      await save('2000-02-29', 1);
      await assert.rejects(save('2000-02-29', 1), { code: '40001' });
      await assert.rejects(save('2000-03-01', 5), { code: '40001' });
    });
    await t.test('other account cannot read or replace the entry', async () => {
      await asUser(b, sessionB);
      assert.equal((await db.query('select * from public.days')).rows.length, 0);
      await save('2000-02-29', 0, ['Owner B', ...blank.slice(1)]);
      assert.equal((await db.query('select * from public.days')).rows.length, 1);
      await asUser();
      const result = await db.query('select reflection from public.days');
      assert.equal((result.rows[0] as {reflection:string[]}).reflection[0], 'Synthetic');
    });
    await t.test('direct write bypass is denied', async () => {
      await assert.rejects(db.query('update public.days set version=10'), { code: '42501' });
      await assert.rejects(db.query('delete from public.days'), { code: '42501' });
    });
    await t.test('future rest is neutral; future prose is rejected', async () => {
      await save('2200-01-01', 0, blank, true);
      await save('2200-01-01', 1, blank, false);
      await assert.rejects(save('2200-01-02'), { code: '22023' });
    });
    await t.test('validates year, timezone, module, nulls and length in the database', async () => {
      for (const invalid of [() => save('1899-12-31'), () => save('2201-01-01'),
        () => save('2000-03-01', 0, blank, false, 'Invalid/Zone'),
        () => save('2000-03-01', 0, blank, false, null),
        () => save('2000-03-01', 0, blank, false, 'UTC', 'unknown'),
        () => save('2000-03-01', 0, ['too few']),
        () => save('2000-03-01', 0, ['x'.repeat(10001), ...blank.slice(1)])]) {
        await assert.rejects(invalid(), { code: '22023' });
      }
      await assert.rejects(db.query("select * from public.save_day('2000-03-01',false,'personal',null,0,'UTC')"), { code: '22023' });
      const result = await save('2000-03-01', 0, ['x'.repeat(10000), ...blank.slice(1)]);
      assert.equal((result.rows[0] as {reflection:string[]}).reflection[0].length, 10000);
    });
    await t.test('TeleoTales journals and connections remain separate from existing channels and other owners', async () => {
      await asUser();
      await save('2000-03-03', 0, ['Synthetic tales', ...blank.slice(1)], false, 'UTC', 'teleotales');
      await save('2000-03-04', 0, ['Synthetic legacy', ...blank.slice(1)], false, 'UTC', 'teliorhythm');
      await db.query("insert into public.youtube_connections(owner_id,slot,channel_id,title,token_cipher) values ($1,'teleotales','synthetic-tales','Synthetic tales','separate-encrypted-payload')", [a]);
      const rows = await db.query<{slot:string;token_cipher:string}>("select slot,token_cipher from public.youtube_connections order by slot");
      assert.deepEqual(rows.rows.map(row => row.slot), ['teleotales', 'teliorhythm']);
      assert.equal(rows.rows.find(row => row.slot === 'teliorhythm')?.token_cipher, 'unchanged-encrypted-payload');
      await asUser(b, sessionB);
      assert.equal((await db.query("select * from public.days where module='teleotales'")).rows.length, 0);
      assert.equal((await db.query("select * from public.youtube_connections where slot='teleotales'")).rows.length, 0);
      await assert.rejects(db.query("insert into public.youtube_connections(owner_id,slot,channel_id,title,token_cipher) values ($1,'teleotales','test','test','test')", [a]), {code:'42501'});
      await asUser();
    });
    await t.test('revoked session immediately loses reads and writes', async () => {
      await asUser();
      await db.query("insert into public.youtube_connections(owner_id,slot,channel_id,title,token_cipher) values ($1,'bit-by-bit','synthetic-channel','Synthetic','encrypted-test-payload')",[a]);
      await asUser(b,sessionB);
      assert.equal((await db.query('select * from public.youtube_connections')).rows.length,0);
      assert.equal((await db.query("delete from public.youtube_connections returning slot")).rows.length,0);
      await assert.rejects(db.query("insert into public.youtube_connections(owner_id,slot,channel_id,title,token_cipher) values ($1,'teliorhythm','test','test','test')",[a]),{code:'42501'});
      await db.exec(`reset role; delete from auth.sessions where id='${sessionA}'`);
      await asUser();
      assert.equal((await db.query('select * from public.youtube_connections')).rows.length,0);
      assert.equal((await db.query('select * from public.days')).rows.length, 0);
      await assert.rejects(save('2000-03-02'), { code: '42501' });
    });
    await t.test('anonymous callers cannot read or execute writes', async () => {
      await db.exec('reset role; set role anon');
      await assert.rejects(db.query('select * from public.days'), { code: '42501' });
      await assert.rejects(db.query('select * from public.youtube_connections'), { code: '42501' });
      await assert.rejects(save(), { code: '42501' });
    });
  } finally { await db.close(); }
});
