begin;

-- Run once through Supabase migrations or the project's SQL editor.
create function public.momentum_valid_reflection(value text[])
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(array_ndims(value) = 1 and array_lower(value, 1) = 1
    and cardinality(value) = 8
    and not exists (select 1 from unnest(value) as item where item is null or length(item) > 10000), false);
$$;

create table public.days (
  owner_id uuid not null references auth.users(id) on delete cascade,
  date date not null check (date between date '1900-01-01' and date '2200-12-31'),
  rest boolean not null default false,
  module text not null check (module in ('personal', 'bit-by-bit', 'teliorhythm', 'growth')),
  reflection text[] not null check (public.momentum_valid_reflection(reflection)),
  version integer not null check (version > 0),
  primary key (owner_id, date)
);
alter table public.days enable row level security;

-- Supabase access JWTs can outlive sign-out. Check the actual session row too.
-- This function returns only a boolean, never authentication records.
create function public.momentum_session_active()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.sessions s
    where s.user_id = auth.uid() and s.id::text = (auth.jwt() ->> 'session_id'));
$$;
revoke all on function public.momentum_session_active() from public, anon;
grant execute on function public.momentum_session_active() to authenticated;

create policy owner_reads on public.days for select to authenticated
  using (owner_id = (select auth.uid()) and (select public.momentum_session_active()));
revoke all on public.days from public, anon, authenticated;
grant select on public.days to authenticated;

-- No client table writes: this function is the only user-accessible write path.
-- Owner always comes from the verified JWT, never an argument.
create function public.save_day(
  p_date date, p_rest boolean, p_module text, p_reflection text[], p_version integer, p_timezone text
)
returns table (date date, rest boolean, module text, reflection text[], version integer)
language plpgsql security definer set search_path = '' as $$
declare
  owner uuid := auth.uid();
  saved public.days;
begin
  if owner is null or not public.momentum_session_active() then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;
  if p_date is null or p_date < date '1900-01-01' or p_date > date '2200-12-31'
    or p_rest is null or p_module is null or p_module not in ('personal', 'bit-by-bit', 'teliorhythm', 'growth')
    or not public.momentum_valid_reflection(p_reflection)
    or p_version is null or p_version < 0 or p_version >= 2147483647
    or p_timezone is null or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_timezone)
  then raise exception using errcode = '22023', message = 'Invalid journal fields'; end if;
  if p_date > (now() at time zone p_timezone)::date
    and exists (select 1 from unnest(p_reflection) as item where regexp_replace(item, '[[:space:]]', '', 'g') <> '')
  then raise exception using errcode = '22023', message = 'Future reflection is not allowed'; end if;

  if p_version = 0 then
    insert into public.days (owner_id, date, rest, module, reflection, version)
      values (owner, p_date, p_rest, p_module, p_reflection, 1)
      on conflict on constraint days_pkey do nothing returning * into saved;
  else
    update public.days d set rest = p_rest, module = p_module, reflection = p_reflection, version = d.version + 1
      where d.owner_id = owner and d.date = p_date and d.version = p_version returning d.* into saved;
  end if;
  if saved.owner_id is null then
    raise exception using errcode = '40001', message = 'Entry changed elsewhere';
  end if;
  return query select saved.date, saved.rest, saved.module, saved.reflection, saved.version;
end;
$$;
revoke all on function public.save_day(date, boolean, text, text[], integer, text) from public, anon;
grant execute on function public.save_day(date, boolean, text, text[], integer, text) to authenticated;
commit;
