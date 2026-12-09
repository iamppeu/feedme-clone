-- Saved articles: a snapshot of a converted article, one per user and final URL.
create table public.saved_articles (
  id uuid not null primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  domain text not null,
  title text not null,
  author text not null default '',
  published text not null default '',
  markdown text not null,
  markdown_length integer generated always as (char_length(markdown)) stored,
  saved_at timestamptz not null default now(),
  unique (user_id, url)
);

-- The list reads the newest saves first for one user.
create index saved_articles_user_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- This project's default privileges grant everything to anon and authenticated.
-- Reset first, then grant only what owners need.
revoke all on public.saved_articles from anon, authenticated;
grant select, delete on public.saved_articles to authenticated;
grant insert (url, domain, title, author, published, markdown, saved_at)
  on public.saved_articles to authenticated;
grant update (url, domain, title, author, published, markdown, saved_at)
  on public.saved_articles to authenticated;

create policy "Users can view their own saved articles"
  on public.saved_articles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own articles"
  on public.saved_articles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own saved articles"
  on public.saved_articles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved articles"
  on public.saved_articles for delete
  to authenticated
  using ((select auth.uid()) = user_id);
