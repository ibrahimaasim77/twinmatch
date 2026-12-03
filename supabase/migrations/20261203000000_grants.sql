-- New Supabase projects don't auto-grant table access to API roles.
-- Row-level security (in the init migration) still limits each user to their own rows.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.matches to authenticated;
grant execute on function public.my_matches() to authenticated;
grant execute on function public.twin_count() to anon, authenticated;
