-- "Show your work": messages from the form on /why. Run once in Supabase's SQL editor.
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  contact text not null check (char_length(contact) <= 120),
  kind text not null check (kind in ('book', 'circle', 'academy', 'app', 'idea')),
  link text not null default '' check (char_length(link) <= 300),
  about text not null check (char_length(about) between 10 and 2000),
  free boolean not null default false,
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  -- For the owner, in the table editor: tick it once answered.
  answered boolean not null default false
);

-- Closed to the public keys: no policies, so only the server's secret key can write or read.
alter table public.submissions enable row level security;
revoke all on public.submissions from anon, authenticated;
