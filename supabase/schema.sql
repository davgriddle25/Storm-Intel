-- Storm Intel database schema. Run once in Supabase: SQL Editor > New query > paste > Run.

-- People allowed into /admin. Add a row after they sign up:
--   insert into admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Patch notes, news, leaks and future updates.
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',            -- Markdown
  category text not null default 'news'
    check (category in ('patch_notes', 'news', 'leak', 'future_update')),
  version text,                              -- e.g. 'v33.10'
  release_at timestamptz,                    -- when the update goes / went live
  cover_image text,
  published boolean not null default false,
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists articles_release_idx on public.articles (release_at desc);

-- Countdowns shown on the home page.
create table if not exists public.countdowns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'event' check (kind in ('season', 'event', 'update', 'shop')),
  target_at timestamptz not null,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Optional 3D models for cosmetics (GLB exported from the game files, e.g. with FModel).
create table if not exists public.cosmetic_models (
  cosmetic_id text primary key,              -- fortnite-api.com id, e.g. CID_028_Athena_Commando_F
  glb_url text not null,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.articles enable row level security;
alter table public.countdowns enable row level security;
alter table public.cosmetic_models enable row level security;

create policy "admins read self" on public.admins for select using (user_id = auth.uid());

create policy "public reads published" on public.articles for select using (published or public.is_admin());
create policy "admins write articles" on public.articles for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads active" on public.countdowns for select using (active or public.is_admin());
create policy "admins write countdowns" on public.countdowns for all using (public.is_admin()) with check (public.is_admin());

create policy "public reads models" on public.cosmetic_models for select using (true);
create policy "admins write models" on public.cosmetic_models for all using (public.is_admin()) with check (public.is_admin());
