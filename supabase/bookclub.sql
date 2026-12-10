-- =====================================================================
-- Book Club setup for shynice.com/bookclub
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> New query -> paste this
-- whole file -> Run. It is safe to run more than once.
--
-- BEFORE YOU RUN: replace YOUR_ADMIN_EMAIL@example.com below with the email
-- you use to sign in at /admin/login (the same as your ADMIN_EMAIL env var).
-- Only that account can add/edit books, upload files and delete comments.
-- =====================================================================

create or replace function public.bookclub_is_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com')
$$;

-- ---------------------------------------------------------------------
-- One row per month's book
-- ---------------------------------------------------------------------
create table if not exists public.bookclub_books (
  id               uuid primary key default gen_random_uuid(),
  month            date not null,            -- stored as the 1st of the month
  title            text not null,
  author           text not null,
  published_year   int,
  picked_by        text,
  blurb            text,                     -- optional short description
  cover_path       text,                     -- storage path in the "bookclub" bucket
  slides_path      text,                     -- PDF or PowerPoint
  notes_path       text,                     -- optional notes file (PDF / Word)
  summary          text,                     -- summary notes typed/pasted in
  meeting_at       timestamptz,
  meeting_link     text,
  meeting_location text,
  created_at       timestamptz not null default now()
);

create index if not exists bookclub_books_month_idx on public.bookclub_books (month desc);

-- ---------------------------------------------------------------------
-- Public comments + ratings (no login: name + text, optional stars/GIF)
-- ---------------------------------------------------------------------
create table if not exists public.bookclub_comments (
  id         uuid primary key default gen_random_uuid(),
  book_id    uuid not null references public.bookclub_books (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  body       text check (body is null or char_length(body) <= 2000),
  rating     smallint check (rating is null or rating between 1 and 5),
  gif_url    text check (gif_url is null or gif_url ~ '^https://media[0-9]*\.giphy\.com/'),
  created_at timestamptz not null default now(),
  -- a post needs at least one of: text, a rating, or a GIF
  constraint bookclub_comments_not_empty check (
    (body is not null and btrim(body) <> '') or rating is not null or gif_url is not null
  )
);

create index if not exists bookclub_comments_book_idx on public.bookclub_comments (book_id, created_at);

-- ---------------------------------------------------------------------
-- Books on the wheel (each member's 1–2 picks)
-- ---------------------------------------------------------------------
create table if not exists public.bookclub_picks (
  id         uuid primary key default gen_random_uuid(),
  person     text not null,
  title      text not null,
  author     text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------
alter table public.bookclub_books    enable row level security;
alter table public.bookclub_comments enable row level security;
alter table public.bookclub_picks    enable row level security;

drop policy if exists "bookclub books readable"   on public.bookclub_books;
drop policy if exists "bookclub books admin"      on public.bookclub_books;
drop policy if exists "bookclub comments readable" on public.bookclub_comments;
drop policy if exists "bookclub comments insert"  on public.bookclub_comments;
drop policy if exists "bookclub comments admin delete" on public.bookclub_comments;
drop policy if exists "bookclub picks readable"   on public.bookclub_picks;
drop policy if exists "bookclub picks admin"      on public.bookclub_picks;

create policy "bookclub books readable" on public.bookclub_books
  for select to anon, authenticated using (true);
create policy "bookclub books admin" on public.bookclub_books
  for all to authenticated using (public.bookclub_is_admin()) with check (public.bookclub_is_admin());

create policy "bookclub comments readable" on public.bookclub_comments
  for select to anon, authenticated using (true);
create policy "bookclub comments insert" on public.bookclub_comments
  for insert to anon, authenticated with check (true);
create policy "bookclub comments admin delete" on public.bookclub_comments
  for delete to authenticated using (public.bookclub_is_admin());

create policy "bookclub picks readable" on public.bookclub_picks
  for select to anon, authenticated using (true);
create policy "bookclub picks admin" on public.bookclub_picks
  for all to authenticated using (public.bookclub_is_admin()) with check (public.bookclub_is_admin());

-- ---------------------------------------------------------------------
-- Storage: public bucket for covers, slides and notes (anyone can view,
-- only you can upload/replace/delete)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('bookclub', 'bookclub', true)
on conflict (id) do update set public = true;

drop policy if exists "bookclub files admin insert" on storage.objects;
drop policy if exists "bookclub files admin update" on storage.objects;
drop policy if exists "bookclub files admin delete" on storage.objects;

create policy "bookclub files admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bookclub' and public.bookclub_is_admin());
create policy "bookclub files admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'bookclub' and public.bookclub_is_admin());
create policy "bookclub files admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'bookclub' and public.bookclub_is_admin());

-- ---------------------------------------------------------------------
-- Current books on the wheel (only added if the list is empty)
-- ---------------------------------------------------------------------
insert into public.bookclub_picks (person, title, author)
select * from (values
  ('Joe',      'Never Flinch',                        'Stephen King'),
  ('Jaylin',   'Insomnia',                            'Sarah Pinborough'),
  ('Shynice',  'The Three-Body Problem',              'Liu Cixin'),
  ('Mr. Dave', '1929',                                'Andrew Ross Sorkin'),
  ('Nico',     'Blood Meridian',                      'Cormac McCarthy'),
  ('Brina',    'The Five People You Meet in Heaven',  'Mitch Albom')
) as v(person, title, author)
where not exists (select 1 from public.bookclub_picks);

-- =====================================================================
-- Added: new members add their own book, and meeting RSVPs
-- (safe to run again)
-- =====================================================================

-- New members can put one book on the wheel themselves
alter table public.bookclub_picks add column if not exists new_member boolean not null default false;

alter table public.bookclub_picks drop constraint if exists bookclub_picks_lengths;
alter table public.bookclub_picks add constraint bookclub_picks_lengths check (
  char_length(btrim(person)) between 1 and 40
  and char_length(btrim(title)) between 1 and 200
  and (author is null or char_length(author) <= 120)
);

drop policy if exists "bookclub picks public insert" on public.bookclub_picks;
create policy "bookclub picks public insert" on public.bookclub_picks
  for insert to anon, authenticated with check (true);

-- "Are you coming?" list for each meeting
create table if not exists public.bookclub_rsvps (
  id         uuid primary key default gen_random_uuid(),
  book_id    uuid not null references public.bookclub_books (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  created_at timestamptz not null default now()
);

-- one entry per name per meeting
create unique index if not exists bookclub_rsvps_unique_name
  on public.bookclub_rsvps (book_id, lower(btrim(name)));

alter table public.bookclub_rsvps enable row level security;

drop policy if exists "bookclub rsvps readable" on public.bookclub_rsvps;
drop policy if exists "bookclub rsvps insert" on public.bookclub_rsvps;
drop policy if exists "bookclub rsvps admin delete" on public.bookclub_rsvps;

create policy "bookclub rsvps readable" on public.bookclub_rsvps
  for select to anon, authenticated using (true);
create policy "bookclub rsvps insert" on public.bookclub_rsvps
  for insert to anon, authenticated with check (true);
create policy "bookclub rsvps admin delete" on public.bookclub_rsvps
  for delete to authenticated using (public.bookclub_is_admin());

-- =====================================================================
-- Added: current members list (safe to run again)
-- =====================================================================

create table if not exists public.bookclub_members (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  source     text not null default 'admin',   -- 'admin' or 'new member'
  created_at timestamptz not null default now()
);

-- one entry per name
create unique index if not exists bookclub_members_unique_name
  on public.bookclub_members (lower(btrim(name)));

alter table public.bookclub_members enable row level security;

drop policy if exists "bookclub members readable" on public.bookclub_members;
drop policy if exists "bookclub members admin" on public.bookclub_members;

create policy "bookclub members readable" on public.bookclub_members
  for select to anon, authenticated using (true);
create policy "bookclub members admin" on public.bookclub_members
  for all to authenticated using (public.bookclub_is_admin()) with check (public.bookclub_is_admin());

-- Anyone who puts a book on the wheel (New member? form or you in admin)
-- is added to the members list automatically.
create or replace function public.bookclub_add_member_from_pick()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.bookclub_members (name, source)
  values (btrim(new.person), case when new.new_member then 'new member' else 'admin' end)
  on conflict do nothing;
  return new;
end
$$;

drop trigger if exists bookclub_picks_add_member on public.bookclub_picks;
create trigger bookclub_picks_add_member
  after insert on public.bookclub_picks
  for each row execute function public.bookclub_add_member_from_pick();

-- Start the list with everyone who already has a book on the wheel
-- (only the first time, while the list is empty)
insert into public.bookclub_members (name)
select distinct on (lower(btrim(person))) btrim(person)
from public.bookclub_picks
where not exists (select 1 from public.bookclub_members)
on conflict do nothing;

-- =====================================================================
-- Added: page and chapter counts for the reading plan (safe to run again)
-- =====================================================================
alter table public.bookclub_books add column if not exists page_count int check (page_count is null or page_count > 0);
alter table public.bookclub_books add column if not exists chapter_count int check (chapter_count is null or chapter_count > 0);
