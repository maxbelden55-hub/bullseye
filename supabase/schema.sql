-- Bullseye database setup. Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.

-- Players (anonymous device ids, optional username)
create table if not exists players (
  id uuid primary key,
  username text unique check (username ~ '^[A-Za-z0-9_]{3,16}$'),
  created_at timestamptz not null default now()
);

-- Questions edited or added in the editor. Built-in questions from the code are used
-- unless a row here with the same id overrides them.
create table if not exists questions (
  id text primary key,
  data jsonb not null,
  retired boolean not null default false,
  verified_at date,
  verified_note text,
  updated_at timestamptz not null default now()
);

-- The 7 question ids for each day. Pinned rows were chosen by an editor; others are
-- frozen automatically the first time a day is played so the set never changes.
create table if not exists daily_sets (
  day date primary key,
  ids text[] not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- Theme weeks scheduled in the editor
create table if not exists theme_weeks (
  id text primary key,
  data jsonb not null
);

-- One row per official daily guess (scored on the server)
create table if not exists round_guesses (
  day date not null,
  player_id uuid not null references players(id) on delete cascade,
  question_id text not null,
  guess numeric,
  points integer not null,
  seconds real,
  created_at timestamptz not null default now(),
  primary key (day, player_id, question_id)
);
create index if not exists round_guesses_day_question on round_guesses (day, question_id);

-- One official finished game per player per day
create table if not exists plays (
  day date not null,
  player_id uuid not null references players(id) on delete cascade,
  score integer not null,
  hard boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (day, player_id)
);
create index if not exists plays_day_score on plays (day, score desc);

-- Lock everything down: only the server (service role key) can read or write.
alter table players enable row level security;
alter table questions enable row level security;
alter table daily_sets enable row level security;
alter table theme_weeks enable row level security;
alter table round_guesses enable row level security;
alter table plays enable row level security;

-- Newer Supabase projects don't grant table access automatically. The server key (service_role)
-- gets full access; the public anon/authenticated roles get none.
grant usage on schema public to service_role;
grant select, insert, update, delete on players, questions, daily_sets, theme_weeks, round_guesses, plays to service_role;
revoke all on players, questions, daily_sets, theme_weeks, round_guesses, plays from anon, authenticated;
