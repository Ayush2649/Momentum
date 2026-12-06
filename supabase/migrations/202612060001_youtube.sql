begin;
create table public.youtube_connections (
  owner_id uuid not null references auth.users(id) on delete cascade,
  slot text not null check (slot in ('bit-by-bit', 'teliorhythm')),
  channel_id text not null check (length(channel_id) between 1 and 128),
  title text not null check (length(title) between 1 and 200),
  token_cipher text not null check (length(token_cipher) between 1 and 32768),
  connected_at timestamptz not null default now(),
  primary key (owner_id, slot)
);
alter table public.youtube_connections enable row level security;
revoke all on public.youtube_connections from public, anon, authenticated;
grant select, insert, update, delete on public.youtube_connections to authenticated;
create policy own_youtube_connections on public.youtube_connections for all to authenticated
  using (owner_id = (select auth.uid()) and (select public.momentum_session_active()))
  with check (owner_id = (select auth.uid()) and (select public.momentum_session_active()));
commit;
