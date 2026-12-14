-- kim.dev portfolio — Supabase schema
-- Run this once in Supabase dashboard → SQL Editor → New query → Run.
-- Safe to run again: everything uses "if not exists" / "or replace".

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────
-- Admins: only these emails can edit projects and read messages
-- ─────────────────────────────────────────────────────────────
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;  -- no policies: nobody reads it directly

-- ⚠ Change this to the email you will log in with on /admin
insert into public.admins (email) values ('kimbaricog4@gmail.com')
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ─────────────────────────────────────────────────────────────
-- Projects
-- ─────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  title           text not null,
  pinned          boolean not null default false,
  collab          boolean not null default false,
  published       boolean not null default true,
  status          text default '',          -- LIVE | PROTOTYPE | IN DEV | GROUP OF 5 | YOU'RE HERE …
  status_note     text default '',          -- "in testing", "gallery done, admin in progress"
  year            int,
  kind            text default '',          -- "Web app", "Client redesign"
  location        text default '',          -- shown under the handle in the post
  short           text default '',
  description     text default '',
  stack           text[] not null default '{}',
  hashtags        text[] not null default '{}',
  build_notes     jsonb not null default '[]'::jsonb,   -- [{label, text, tag}]
  links           jsonb not null default '{}'::jsonb,   -- {live, code}
  images          text[] not null default '{}',
  theme           jsonb not null default '{}'::jsonb,   -- {bg, bg2, accent, text}
  art             text default '',          -- built-in CSS cover when there are no images
  case_problem    text default '',
  case_minutes    int default 3,
  case_study      jsonb not null default '[]'::jsonb,   -- slides
  resume_bullets  text[] not null default '{}',
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects: read published" on public.projects;
create policy "projects: read published" on public.projects
  for select using (published or public.is_admin());

drop policy if exists "projects: admin insert" on public.projects;
create policy "projects: admin insert" on public.projects
  for insert with check (public.is_admin());

drop policy if exists "projects: admin update" on public.projects;
create policy "projects: admin update" on public.projects
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "projects: admin delete" on public.projects;
create policy "projects: admin delete" on public.projects
  for delete using (public.is_admin());

-- ─────────────────────────────────────────────────────────────
-- Messages from the contact chat
-- ─────────────────────────────────────────────────────────────
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  topic       text check (char_length(topic) <= 60),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 200),
  budget      text check (char_length(budget) <= 60),
  timeline    text check (char_length(timeline) <= 60),
  body        text check (char_length(body) <= 5000),
  transcript  jsonb default '[]'::jsonb,
  read        boolean not null default false
);

alter table public.messages enable row level security;

drop policy if exists "messages: anyone can send" on public.messages;
create policy "messages: anyone can send" on public.messages
  for insert with check (read = false);

drop policy if exists "messages: admin read" on public.messages;
create policy "messages: admin read" on public.messages
  for select using (public.is_admin());

drop policy if exists "messages: admin update" on public.messages;
create policy "messages: admin update" on public.messages
  for update using (public.is_admin());

drop policy if exists "messages: admin delete" on public.messages;
create policy "messages: admin delete" on public.messages
  for delete using (public.is_admin());

-- ─────────────────────────────────────────────────────────────
-- Table access for the API roles. Newer Supabase projects don't grant this
-- automatically; the row-level security policies above still decide who sees what.
-- ─────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Storage bucket for project screenshots (public read)
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do update set public = true;

drop policy if exists "project-images: public read" on storage.objects;
create policy "project-images: public read" on storage.objects
  for select using (bucket_id = 'project-images');

drop policy if exists "project-images: admin insert" on storage.objects;
create policy "project-images: admin insert" on storage.objects
  for insert with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "project-images: admin update" on storage.objects;
create policy "project-images: admin update" on storage.objects
  for update using (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "project-images: admin delete" on storage.objects;
create policy "project-images: admin delete" on storage.objects
  for delete using (bucket_id = 'project-images' and public.is_admin());

-- ─────────────────────────────────────────────────────────────
-- Realtime: the public site refreshes when projects change
-- ─────────────────────────────────────────────────────────────
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'projects'
  ) then
    alter publication supabase_realtime add table public.projects;
  end if;
end $$;
