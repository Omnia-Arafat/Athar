-- "Show your work": messages from the form on /why. Run once: pnpm db:setup (safe to run again).
create table if not exists submissions (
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
