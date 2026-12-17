-- ashleysestates.com visit analytics (feeds admin.ashleysestates.com).
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run. Safe to run twice.
-- Only the website's server functions (secret key) can read or write these tables:
-- row level security is ON with no policies, so the public key can't touch them.

create table if not exists public.events (
  id       bigint generated always as identity primary key,
  ts       timestamptz not null default now(),
  ip       text,
  ua       text,
  vid      text,
  event    text,
  section  text,
  t        integer,
  path     text,
  ref      text
);
create index if not exists events_ts_idx    on public.events (ts);
create index if not exists events_event_idx on public.events (event);

create table if not exists public.leads (
  id      bigint generated always as identity primary key,
  ts      timestamptz not null default now(),
  ip      text,
  ua      text,
  vid     text,
  type    text,
  fields  jsonb
);
create index if not exists leads_ts_idx on public.leads (ts);

alter table public.events enable row level security;
alter table public.leads  enable row level security;

-- Newer Supabase projects don't open new tables to the server key automatically: allow it here.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.events, public.leads to service_role;
grant usage, select on all sequences in schema public to service_role;
