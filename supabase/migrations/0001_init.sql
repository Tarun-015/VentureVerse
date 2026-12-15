-- VENTUREVERSE schema v1
-- Content (courses, cases, quizzes, game settings) lives in the repo under src/content.
-- This database stores only student data.
--
-- Security model
--   * Row-level security is on for every table.
--   * Students may read only their own rows.
--   * Students may write only self-reported data (profile, resource progress, case drafts).
--   * Anything that is scored (quizzes, case submissions, evaluations, game rounds, XP)
--     is written only by the server with the service role, after it has checked who the user is.

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  institution text not null default '' check (char_length(institution) <= 80),
  programme text not null default '' check (char_length(programme) <= 40),
  interests text[] not null default '{}',
  show_on_leaderboard boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(left(new.raw_user_meta_data ->> 'display_name', 60), ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Academy ----------
create table public.resource_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  resource_id text not null,
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resource_id text not null,
  answers int[] not null,
  correct int not null check (correct >= 0),
  total int not null check (total > 0),
  created_at timestamptz not null default now()
);
create index on public.quiz_attempts (user_id, resource_id);

-- ---------- Case Arena ----------
create table public.case_drafts (
  user_id uuid not null references auth.users (id) on delete cascade,
  case_id text not null,
  answer jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

create table public.case_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  case_id text not null,
  attempt int not null check (attempt between 1 and 3),
  answer jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'evaluated', 'failed')),
  created_at timestamptz not null default now(),
  unique (user_id, case_id, attempt)
);

create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.case_submissions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  model text not null,
  prompt_version text not null,
  rubric_version text not null,
  overall numeric(3, 2) not null check (overall between 1 and 5),
  criteria jsonb not null,
  strengths jsonb not null default '[]',
  weaknesses jsonb not null default '[]',
  next_step text not null default '',
  flag text not null default '',
  dropped_quotes int not null default 0,
  created_at timestamptz not null default now()
);

create table public.score_disputes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  evaluation_id uuid not null references public.evaluations (id) on delete cascade,
  reason text not null check (char_length(reason) between 10 and 1000),
  status text not null default 'open' check (status in ('open', 'upheld', 'rejected')),
  created_at timestamptz not null default now(),
  unique (user_id, evaluation_id)
);

-- ---------- Startup World ----------
create table public.sim_companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 28),
  mode text not null check (mode in ('season', 'free')),
  season text,
  seed int not null,
  state jsonb not null,
  status text not null default 'active' check (status in ('active', 'bankrupt', 'finished', 'archived')),
  score int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((mode = 'season') = (season is not null))
);
-- One playable company per student at a time.
create unique index one_active_company on public.sim_companies (user_id) where status = 'active';
-- One run per student per season, so the leaderboard can't be farmed by restarting.
create unique index one_run_per_season on public.sim_companies (user_id, season) where mode = 'season';

create table public.sim_rounds (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.sim_companies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  round_no int not null check (round_no between 1 and 12),
  decisions jsonb not null,
  report jsonb not null,
  created_at timestamptz not null default now(),
  unique (company_id, round_no)
);

-- ---------- Progress ----------
create table public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null,
  source_id text not null,
  amount int not null check (amount between 0 and 500),
  created_at timestamptz not null default now(),
  unique (user_id, source, source_id)
);

create table public.achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- ---------- Operations ----------
create table public.ai_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  purpose text not null,
  model text not null,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  latency_ms int not null default 0,
  ok boolean not null,
  created_at timestamptz not null default now()
);
create index on public.ai_calls (user_id, created_at);

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.resource_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.case_drafts enable row level security;
alter table public.case_submissions enable row level security;
alter table public.evaluations enable row level security;
alter table public.score_disputes enable row level security;
alter table public.sim_companies enable row level security;
alter table public.sim_rounds enable row level security;
alter table public.xp_events enable row level security;
alter table public.achievements enable row level security;
alter table public.ai_calls enable row level security;

-- Read own rows everywhere.
create policy own_read on public.profiles for select to authenticated using (id = auth.uid());
create policy own_read on public.resource_progress for select to authenticated using (user_id = auth.uid());
create policy own_read on public.quiz_attempts for select to authenticated using (user_id = auth.uid());
create policy own_read on public.case_drafts for select to authenticated using (user_id = auth.uid());
create policy own_read on public.case_submissions for select to authenticated using (user_id = auth.uid());
create policy own_read on public.evaluations for select to authenticated using (user_id = auth.uid());
create policy own_read on public.score_disputes for select to authenticated using (user_id = auth.uid());
create policy own_read on public.sim_companies for select to authenticated using (user_id = auth.uid());
create policy own_read on public.sim_rounds for select to authenticated using (user_id = auth.uid());
create policy own_read on public.xp_events for select to authenticated using (user_id = auth.uid());
create policy own_read on public.achievements for select to authenticated using (user_id = auth.uid());
-- ai_calls: no student access at all.

-- Self-reported data students may write themselves.
create policy own_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own_write on public.resource_progress for insert to authenticated with check (user_id = auth.uid());
create policy own_update on public.resource_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_write on public.case_drafts for insert to authenticated with check (user_id = auth.uid());
create policy own_update on public.case_drafts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_write on public.score_disputes for insert to authenticated with check (user_id = auth.uid());

-- Students may edit only these profile columns (never is_admin).
revoke update on public.profiles from authenticated;
grant update (display_name, institution, programme, interests, show_on_leaderboard, updated_at) on public.profiles to authenticated;

-- ---------- Leaderboards (only public-safe columns leave the function) ----------
create function public.season_leaderboard(p_season text, p_limit int default 50)
returns table (rank bigint, display_name text, company text, score int, is_me boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by c.score desc, c.updated_at asc),
         coalesce(nullif(p.display_name, ''), 'Student'),
         c.name, c.score, c.user_id = auth.uid()
  from sim_companies c join profiles p on p.id = c.user_id
  where c.mode = 'season' and c.season = p_season
    and c.status in ('finished', 'bankrupt') and c.score is not null
    and (p.show_on_leaderboard or c.user_id = auth.uid())
  order by 1
  limit least(greatest(p_limit, 1), 200)
$$;

create function public.xp_leaderboard(p_limit int default 50)
returns table (rank bigint, display_name text, xp bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(x.amount) desc),
         coalesce(nullif(p.display_name, ''), 'Student'),
         sum(x.amount), x.user_id = auth.uid()
  from xp_events x join profiles p on p.id = x.user_id
  where p.show_on_leaderboard or x.user_id = auth.uid()
  group by x.user_id, p.display_name
  order by 1
  limit least(greatest(p_limit, 1), 200)
$$;

revoke all on function public.season_leaderboard(text, int) from public, anon;
revoke all on function public.xp_leaderboard(int) from public, anon;
grant execute on function public.season_leaderboard(text, int) to authenticated;
grant execute on function public.xp_leaderboard(int) to authenticated;

-- ---------- Account deletion (test AUTH-06) ----------
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();  -- cascades to every table above
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
