-- TwinMatch schema. Paste into Supabase → SQL Editor → Run.
-- (Safe to re-run while there's no real data: it rebuilds the tables.)
--
-- How matching works: each person stores
--   me   = their own facts            (country, city, age, sign, listens, joined)
--   twin = what their Audio Twin card says about their twin (same keys)
--   shared = the "How you're connected" screen, which BOTH twins see identically
--            (the two artists you "hop" between, # of shared top artists, shared genre)
-- A and B are a match when their shared screens are identical AND
-- A.twin describes B.me AND B.twin describes A.me (core keys, both directions).
-- City is shown but not required: the card only says "close to <city>".

drop table if exists public.matches cascade;
drop table if exists public.profiles cascade;

create table public.profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  contact      text not null,               -- only revealed to people you match with
  me           jsonb not null,
  twin         jsonb not null,
  shared       jsonb not null,
  updated_at   timestamptz not null default now(),
  constraint adults_only check ((me ->> 'age')::int >= 18)
);

create table public.matches (
  id         bigint generated always as identity primary key,
  user_a     uuid not null references public.profiles(user_id) on delete cascade,
  user_b     uuid not null references public.profiles(user_id) on delete cascade,
  score      numeric not null,
  created_at timestamptz not null default now(),
  constraint ordered_pair check (user_a < user_b),
  unique (user_a, user_b)
);

create or replace function public.core_keys() returns text[]
language sql immutable as $$ select array['country','age','sign','listens','joined'] $$;

create or replace function public.norm(v text) returns text
language sql immutable as $$ select nullif(lower(regexp_replace(trim(v), '\s+', ' ', 'g')), '') $$;

-- Does a twin description fit a person's own facts on every core key?
create or replace function public.describes(twin jsonb, me jsonb) returns boolean
language sql immutable as $$
  select bool_and(norm(twin ->> k) is not null and norm(twin ->> k) = norm(me ->> k))
  from unnest(core_keys()) k
$$;

-- Both people's "How you're connected" screens must be the same.
-- The two hop artists are compared as a pair in either order.
create or replace function public.same_shared(a jsonb, b jsonb) returns boolean
language sql immutable as $$
  select norm(a ->> 'genre') is not null
     and norm(a ->> 'genre') = norm(b ->> 'genre')
     and norm(a ->> 'artist_count') = norm(b ->> 'artist_count')
     and (select array_agg(norm(x) order by norm(x)) from unnest(array[a ->> 'artist1', a ->> 'artist2']) x)
       = (select array_agg(norm(x) order by norm(x)) from unnest(array[b ->> 'artist1', b ->> 'artist2']) x)
$$;

-- Share of all compared fields (core + city, both directions) that agree.
create or replace function public.pair_score(a jsonb, a_twin jsonb, b jsonb, b_twin jsonb)
returns numeric language sql immutable as $$
  select round(avg(case when norm(x ->> k) = norm(y ->> k) then 1 else 0 end), 4)
  from unnest(core_keys() || array['city']) k,
       (values (a_twin, b), (b_twin, a)) as pairs(x, y)
$$;

create or replace function public.find_matches() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from matches where user_a = new.user_id or user_b = new.user_id;
  insert into matches (user_a, user_b, score)
  select least(new.user_id, p.user_id), greatest(new.user_id, p.user_id),
         pair_score(new.me, new.twin, p.me, p.twin)
  from profiles p
  where p.user_id <> new.user_id
    and same_shared(new.shared, p.shared)
    and describes(new.twin, p.me)
    and describes(p.twin, new.me)
  on conflict do nothing;
  return new;
end $$;

create trigger profiles_find_matches
  after insert or update of me, twin, shared on public.profiles
  for each row execute function public.find_matches();

-- ---------- Privacy ----------
alter table public.profiles enable row level security;
alter table public.matches  enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own matches" on public.matches
  for select using (auth.uid() in (user_a, user_b));

-- The ONLY way anyone sees someone else's name/contact: you matched.
create or replace function public.my_matches()
returns table (match_id bigint, score numeric, matched_at timestamptz,
               display_name text, contact text, city text, country text)
language sql stable security definer set search_path = public as $$
  select m.id, m.score, m.created_at, p.display_name, p.contact,
         p.me ->> 'city', p.me ->> 'country'
  from matches m
  join profiles p on p.user_id = case when m.user_a = auth.uid() then m.user_b else m.user_a end
  where auth.uid() in (m.user_a, m.user_b)
  order by m.created_at desc
$$;

-- How many people are looking (for the landing page counter). No personal data.
create or replace function public.twin_count() returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from profiles
$$;
grant execute on function public.twin_count() to anon, authenticated;

alter publication supabase_realtime add table public.matches;
