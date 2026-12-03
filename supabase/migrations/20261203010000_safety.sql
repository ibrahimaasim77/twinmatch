-- Safety: report + block a match, and delete your own account.

create table public.blocks (
  blocker    uuid not null references auth.users(id) on delete cascade,
  blocked    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

create table public.reports (
  id         bigint generated always as identity primary key,
  reporter   uuid references auth.users(id) on delete set null,
  reported   uuid references auth.users(id) on delete set null,
  reason     text not null check (length(reason) between 1 and 500),
  -- snapshot so a report survives the reported person deleting their account
  reported_name    text,
  reported_contact text,
  created_at timestamptz not null default now()
);

-- Only reachable through the functions below (and the dashboard).
alter table public.blocks  enable row level security;
alter table public.reports enable row level security;

-- Matching now skips pairs where either side blocked the other.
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
    and not exists (
      select 1 from blocks b
      where (b.blocker = new.user_id and b.blocked = p.user_id)
         or (b.blocker = p.user_id and b.blocked = new.user_id))
  on conflict do nothing;
  return new;
end $$;

-- Report a match: files the report, blocks them, removes the match.
create or replace function public.report_match(p_match_id bigint, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare other uuid;
begin
  select case when user_a = auth.uid() then user_b else user_a end into other
  from matches where id = p_match_id and auth.uid() in (user_a, user_b);
  if other is null then raise exception 'match not found'; end if;

  insert into reports (reporter, reported, reason, reported_name, reported_contact)
  select auth.uid(), other, left(coalesce(nullif(trim(p_reason), ''), 'no reason given'), 500),
         display_name, contact
  from profiles where user_id = other;

  insert into blocks (blocker, blocked) values (auth.uid(), other) on conflict do nothing;
  delete from matches where id = p_match_id;
end $$;

-- Delete everything about you: auth user cascades to profile, matches, blocks.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.report_match(bigint, text) from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.report_match(bigint, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
