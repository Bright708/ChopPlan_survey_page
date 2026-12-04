-- ChopPlan fake-door results. Paste one query at a time into the Supabase
-- SQL editor and press Run. Days are in Ghana time (Africa/Accra = UTC).
--
-- Terms:
--   visits   = sessions with a page_view
--   tappers  = sessions that tapped "Get my plan" at least once
--   sign-ups = rows in signups (people who left a contact)


-- 1a. Unique sessions per day (total) ---------------------------------------
select
  (created_at at time zone 'Africa/Accra')::date as day,
  count(distinct session_id) filter (where event = 'page_view') as visits,
  count(distinct session_id) filter (where event = 'cta_click') as tappers,
  count(distinct session_id) as all_sessions
from public.events
group by 1
order by 1;


-- 1b. Unique sessions per day, by source ------------------------------------
select
  (created_at at time zone 'Africa/Accra')::date as day,
  source,
  count(distinct session_id) filter (where event = 'page_view') as visits,
  count(distinct session_id) filter (where event = 'cta_click') as tappers
from public.events
group by 1, 2
order by 1, visits desc;


-- 2. Tap rate by source (cta_click sessions ÷ page_view sessions) -----------
select
  source,
  count(distinct session_id) filter (where event = 'page_view') as visits,
  count(distinct session_id) filter (where event = 'cta_click') as tappers,
  round(
    100.0 * count(distinct session_id) filter (where event = 'cta_click')
    / nullif(count(distinct session_id) filter (where event = 'page_view'), 0),
    1
  ) as tap_rate_pct
from public.events
group by source
order by visits desc;


-- 3a. Sign-ups total ---------------------------------------------------------
select
  count(*)                        as signups,
  count(distinct lower(contact))  as unique_contacts
from public.signups;


-- 3b. Sign-ups by budget band ------------------------------------------------
select
  coalesce(budget_band, 'not given') as budget_band,
  count(*) as signups,
  round(100.0 * count(*) / nullif(sum(count(*)) over (), 0), 1) as pct
from public.signups
group by 1
order by case coalesce(budget_band, 'not given')
  when 'under-100' then 1 when '100-150' then 2
  when '150-200' then 3 when 'over-200' then 4 else 5 end;


-- 3c. Sign-ups by source -----------------------------------------------------
select source, count(*) as signups
from public.signups
group by source
order by signups desc;


-- 4. One-row summary + your decision rule (50+ tappers, 20+ sign-ups) -------
-- To look at only the test week, uncomment the two "where" lines and set the date.
with e as (
  select
    count(distinct session_id) filter (where event = 'page_view') as visits,
    count(distinct session_id) filter (where event = 'cta_click') as tappers
  from public.events
  -- where created_at >= timestamptz '2026-12-07 00:00+00'
),
s as (
  select count(distinct lower(contact)) as signups
  from public.signups
  -- where created_at >= timestamptz '2026-12-07 00:00+00'
)
select
  e.visits,
  e.tappers,
  s.signups,
  round(100.0 * e.tappers / nullif(e.visits, 0), 1)  as tap_rate_pct,     -- tappers ÷ visits
  round(100.0 * s.signups / nullif(e.tappers, 0), 1) as signup_rate_pct,  -- sign-ups ÷ tappers
  case
    when e.tappers >= 50 and s.signups >= 20 then 'BUILD IT'
    else 'not yet (' || greatest(50 - e.tappers, 0) || ' more tappers, '
                     || greatest(20 - s.signups, 0) || ' more sign-ups)'
  end as decision
from e, s;
