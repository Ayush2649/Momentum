begin;

-- Keep existing IDs, ciphertext, owners and journal history unchanged.
alter table public.days drop constraint days_module_check;
alter table public.days add constraint days_module_check
  check (module in ('personal', 'bit-by-bit', 'teliorhythm', 'teleotales', 'growth'));
alter table public.youtube_connections drop constraint youtube_connections_slot_check;
alter table public.youtube_connections add constraint youtube_connections_slot_check
  check (slot in ('bit-by-bit', 'teliorhythm', 'teleotales'));

create or replace function public.save_day(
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
    or p_rest is null or p_module is null or p_module not in ('personal', 'bit-by-bit', 'teliorhythm', 'teleotales', 'growth')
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

commit;
