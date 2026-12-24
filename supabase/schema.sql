-- Smartest Nation — Supabase Schema & Atomic Elo RPC
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> Run.

-- 1. Countries table (global Elo standings)
create table if not exists public.countries (
  code text primary key,
  name text not null,
  flag text not null,
  season integer not null default 1500,
  weekly integer not null default 1500,
  alltime integer not null default 1500,
  games integer not null default 0,
  correct_answers integer not null default 0,
  total_questions integer not null default 0,
  trend integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. Anonymous / registered player profiles
create table if not exists public.players (
  id text primary key,
  handle text not null,
  country_code text not null references public.countries(code),
  elo integer not null default 1200,
  best_elo integer not null default 1200,
  games integer not null default 0,
  wins integer not null default 0,
  losses integer not null default 0,
  draws integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Completed matches log
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  room_id text unique not null,
  category text not null,
  difficulty text not null,
  player_a_id text not null references public.players(id),
  player_a_country text not null references public.countries(code),
  player_a_score integer not null,
  player_b_id text not null references public.players(id),
  player_b_country text not null references public.countries(code),
  player_b_score integer not null,
  created_at timestamptz not null default now()
);

-- 4. Flagged question reports
create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id text not null,
  reporter_id text,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.countries enable row level security;
alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.question_reports enable row level security;

-- Public read policies (leaderboards are public)
create policy "Public read countries" on public.countries for select using (true);
create policy "Public read players" on public.players for select using (true);
create policy "Public read matches" on public.matches for select using (true);
create policy "Anyone can report a question" on public.question_reports for insert with check (true);

-- Atomic RPC: record a completed 1v1 match & update both player and country Elo
create or replace function public.record_match(
  p_room_id text,
  p_category text,
  p_difficulty text,
  p_a_id text,
  p_a_handle text,
  p_a_country text,
  p_a_score integer,
  p_b_id text,
  p_b_handle text,
  p_b_country text,
  p_b_score integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_a players%rowtype;
  v_b players%rowtype;
  v_ca countries%rowtype;
  v_cb countries%rowtype;
  v_score_a numeric;
  v_exp_a numeric;
  v_ka integer;
  v_kb integer;
  v_delta_a integer;
  v_delta_b integer;
  v_country_exp numeric;
  v_country_delta integer;
begin
  -- Idempotency: ignore duplicate submissions for the same room
  if exists (select 1 from matches where room_id = p_room_id) then
    return jsonb_build_object('status', 'already_recorded');
  end if;

  -- Ensure players exist
  insert into players (id, handle, country_code) values (p_a_id, p_a_handle, p_a_country)
    on conflict (id) do update set handle = excluded.handle, country_code = excluded.country_code;
  insert into players (id, handle, country_code) values (p_b_id, p_b_handle, p_b_country)
    on conflict (id) do update set handle = excluded.handle, country_code = excluded.country_code;

  select * into v_a from players where id = p_a_id for update;
  select * into v_b from players where id = p_b_id for update;
  select * into v_ca from countries where code = p_a_country for update;
  select * into v_cb from countries where code = p_b_country for update;

  v_score_a := case when p_a_score > p_b_score then 1 when p_a_score < p_b_score then 0 else 0.5 end;
  v_exp_a := 1.0 / (1.0 + power(10.0, (v_b.elo - v_a.elo)::numeric / 400.0));
  v_ka := case when v_a.games < 20 then 40 else 16 end;
  v_kb := case when v_b.games < 20 then 40 else 16 end;

  v_delta_a := round(v_ka * (v_score_a - v_exp_a));
  if v_score_a = 1 and v_delta_a < 1 then v_delta_a := 1; end if;
  v_delta_b := round(v_kb * ((1 - v_score_a) - (1 - v_exp_a)));
  if v_score_a = 0 and v_delta_b < 1 then v_delta_b := 1; end if;

  update players set
    elo = greatest(800, elo + v_delta_a),
    best_elo = greatest(best_elo, elo + v_delta_a),
    games = games + 1,
    wins = wins + case when v_score_a = 1 then 1 else 0 end,
    losses = losses + case when v_score_a = 0 then 1 else 0 end,
    draws = draws + case when v_score_a = 0.5 then 1 else 0 end,
    updated_at = now()
  where id = p_a_id;

  update players set
    elo = greatest(800, elo + v_delta_b),
    best_elo = greatest(best_elo, elo + v_delta_b),
    games = games + 1,
    wins = wins + case when v_score_a = 0 then 1 else 0 end,
    losses = losses + case when v_score_a = 1 then 1 else 0 end,
    draws = draws + case when v_score_a = 0.5 then 1 else 0 end,
    updated_at = now()
  where id = p_b_id;

  -- Update country Elo only when two distinct countries play
  if p_a_country <> p_b_country then
    v_country_exp := 1.0 / (1.0 + power(10.0, (v_cb.season - v_ca.season)::numeric / 400.0));
    v_country_delta := round(6 * (v_score_a - v_country_exp));
    if v_score_a = 1 and v_country_delta < 1 then v_country_delta := 1; end if;
    if v_score_a = 0 and v_country_delta > -1 then v_country_delta := -1; end if;

    update countries set
      season = season + v_country_delta,
      weekly = weekly + v_country_delta,
      alltime = alltime + round(v_country_delta * 0.5),
      games = games + 1,
      correct_answers = correct_answers + p_a_score,
      total_questions = total_questions + 5,
      trend = trend + v_country_delta,
      updated_at = now()
    where code = p_a_country;

    update countries set
      season = season - v_country_delta,
      weekly = weekly - v_country_delta,
      alltime = alltime - round(v_country_delta * 0.5),
      games = games + 1,
      correct_answers = correct_answers + p_b_score,
      total_questions = total_questions + 5,
      trend = trend - v_country_delta,
      updated_at = now()
    where code = p_b_country;
  end if;

  insert into matches (
    room_id, category, difficulty,
    player_a_id, player_a_country, player_a_score,
    player_b_id, player_b_country, player_b_score
  ) values (
    p_room_id, p_category, p_difficulty,
    p_a_id, p_a_country, p_a_score,
    p_b_id, p_b_country, p_b_score
  );

  return jsonb_build_object(
    'status', 'recorded',
    'delta_a', v_delta_a,
    'delta_b', v_delta_b,
    'country_delta_a', coalesce(v_country_delta, 0)
  );
end;
$$;

grant execute on function public.record_match to anon, authenticated;

-- Seed initial countries
insert into public.countries (code, name, flag, season, weekly, alltime) values
  ('NG', 'Nigeria', '🇳🇬', 1500, 1500, 1500),
  ('GH', 'Ghana', '🇬🇭', 1500, 1500, 1500),
  ('KE', 'Kenya', '🇰🇪', 1500, 1500, 1500),
  ('ZA', 'South Africa', '🇿🇦', 1500, 1500, 1500),
  ('EG', 'Egypt', '🇪🇬', 1500, 1500, 1500),
  ('MA', 'Morocco', '🇲🇦', 1500, 1500, 1500),
  ('ET', 'Ethiopia', '🇪🇹', 1500, 1500, 1500),
  ('RW', 'Rwanda', '🇷🇼', 1500, 1500, 1500),
  ('SN', 'Senegal', '🇸🇳', 1500, 1500, 1500),
  ('CM', 'Cameroon', '🇨🇲', 1500, 1500, 1500),
  ('TZ', 'Tanzania', '🇹🇿', 1500, 1500, 1500),
  ('JP', 'Japan', '🇯🇵', 1500, 1500, 1500),
  ('SG', 'Singapore', '🇸🇬', 1500, 1500, 1500),
  ('AU', 'Australia', '🇦🇺', 1500, 1500, 1500),
  ('DE', 'Germany', '🇩🇪', 1500, 1500, 1500),
  ('FI', 'Finland', '🇫🇮', 1500, 1500, 1500),
  ('NL', 'Netherlands', '🇳🇱', 1500, 1500, 1500),
  ('GB', 'United Kingdom', '🇬🇧', 1500, 1500, 1500),
  ('KR', 'South Korea', '🇰🇷', 1500, 1500, 1500),
  ('CA', 'Canada', '🇨🇦', 1500, 1500, 1500),
  ('SE', 'Sweden', '🇸🇪', 1500, 1500, 1500),
  ('CH', 'Switzerland', '🇨🇭', 1500, 1500, 1500),
  ('FR', 'France', '🇫🇷', 1500, 1500, 1500),
  ('US', 'United States', '🇺🇸', 1500, 1500, 1500),
  ('IN', 'India', '🇮🇳', 1500, 1500, 1500),
  ('UA', 'Ukraine', '🇺🇦', 1500, 1500, 1500),
  ('PL', 'Poland', '🇵🇱', 1500, 1500, 1500),
  ('NO', 'Norway', '🇳🇴', 1500, 1500, 1500),
  ('IE', 'Ireland', '🇮🇪', 1500, 1500, 1500),
  ('ES', 'Spain', '🇪🇸', 1500, 1500, 1500),
  ('IT', 'Italy', '🇮🇹', 1500, 1500, 1500),
  ('BR', 'Brazil', '🇧🇷', 1500, 1500, 1500),
  ('NZ', 'New Zealand', '🇳🇿', 1500, 1500, 1500),
  ('AR', 'Argentina', '🇦🇷', 1500, 1500, 1500),
  ('PH', 'Philippines', '🇵🇭', 1500, 1500, 1500),
  ('ID', 'Indonesia', '🇮🇩', 1500, 1500, 1500),
  ('TR', 'Türkiye', '🇹🇷', 1500, 1500, 1500),
  ('MX', 'Mexico', '🇲🇽', 1500, 1500, 1500),
  ('UY', 'Uruguay', '🇺🇾', 1500, 1500, 1500),
  ('CO', 'Colombia', '🇨🇴', 1500, 1500, 1500),
  ('PK', 'Pakistan', '🇵🇰', 1500, 1500, 1500),
  ('VN', 'Vietnam', '🇻🇳', 1500, 1500, 1500),
  ('TH', 'Thailand', '🇹🇭', 1500, 1500, 1500),
  ('JM', 'Jamaica', '🇯🇲', 1500, 1500, 1500)
on conflict (code) do nothing;
