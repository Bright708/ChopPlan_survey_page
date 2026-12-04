-- ChopPlan fake-door test: anonymous event counts + opt-in sign-ups.
-- Run once in the Supabase SQL editor (Dashboard → SQL Editor → New query).

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  event       text not null check (event in ('page_view', 'cta_click', 'signup')),
  source      text not null default 'direct'
              check (char_length(source) between 1 and 40 and source ~ '^[a-z0-9-]+$'),
  session_id  text not null
              check (char_length(session_id) between 8 and 40 and session_id ~ '^[A-Za-z0-9-]+$')
);

comment on table public.events is
  'Anonymous page_view / cta_click / signup events. No IP, no user agent, no contact.';

create index if not exists events_session_event_idx on public.events (session_id, event);
create index if not exists events_created_at_idx    on public.events (created_at);

create table if not exists public.signups (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  contact      text not null check (char_length(contact) between 1 and 120),
  budget_band  text check (budget_band in ('under-100', '100-150', '150-200', 'over-200')),
  source       text not null default 'direct'
               check (char_length(source) between 1 and 40 and source ~ '^[a-z0-9-]+$'),
  consent      boolean not null check (consent)
);

comment on table public.signups is
  'Opt-in launch contacts. Used only to announce the launch.';

create index if not exists signups_created_at_idx on public.signups (created_at);

-- ---------------------------------------------------------------------------
-- Row Level Security: the anon role may INSERT only. No SELECT/UPDATE/DELETE.
-- You read the data as the project owner in the SQL editor, which bypasses RLS.
-- ---------------------------------------------------------------------------

alter table public.events  enable row level security;
alter table public.signups enable row level security;

revoke all on table public.events  from anon, authenticated;
revoke all on table public.signups from anon, authenticated;
grant insert on table public.events  to anon;
grant insert on table public.signups to anon;

drop policy if exists "anon can insert events" on public.events;
create policy "anon can insert events"
  on public.events for insert to anon
  with check (true);

drop policy if exists "anon can insert signups" on public.signups;
create policy "anon can insert signups"
  on public.signups for insert to anon
  with check (consent);

-- ---------------------------------------------------------------------------
-- Per-session limits: 1 page_view, at most 3 cta_click, at most 3 signup.
-- Extra rows are silently dropped, so refreshes can't inflate the counts
-- even if someone calls the API directly. Runs as the table owner so it can
-- count rows that anon itself is not allowed to read.
-- ---------------------------------------------------------------------------

create or replace function public.events_enforce_session_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_allowed int;
  existing    int;
begin
  max_allowed := case new.event
    when 'page_view' then 1
    when 'cta_click' then 3
    when 'signup'    then 3
  end;

  -- Serialise inserts for the same session so two fast taps can't both slip in.
  perform pg_advisory_xact_lock(hashtext('chopplan:' || new.session_id));

  select count(*) into existing
  from public.events e
  where e.session_id = new.session_id and e.event = new.event;

  if existing >= max_allowed then
    return null; -- skip this row
  end if;
  return new;
end;
$$;

revoke all on function public.events_enforce_session_limit() from public, anon, authenticated;

drop trigger if exists events_session_limit on public.events;
create trigger events_session_limit
  before insert on public.events
  for each row execute function public.events_enforce_session_limit();
