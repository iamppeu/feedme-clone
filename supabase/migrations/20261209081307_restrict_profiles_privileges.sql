-- This project's default privileges grant every table privilege to anon and
-- authenticated, which overrode the column-level grant in create_profiles.
-- Reset to least privilege: owners read their row and edit display_name only.
revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
