-- 015_publications.sql
-- Publications table for the /publications page.
-- RUN ONCE in the Supabase dashboard (SQL editor) — the anon key cannot
-- run DDL. Until this is run, the public /publications page shows its
-- honest "coming soon" state for all three categories and the admin
-- Publications tab shows "No entries yet" (both handle the missing
-- table gracefully); after it is run, the admin can add newsletter,
-- magazine and prospectus entries and they appear on the page.
--
-- file_url accepts ANY link, stored exactly as pasted: a direct PDF
-- URL or a Google Drive share link (drive.google.com/file/d/.../view).
-- The public page opens the link as-is — a Drive link opens the Drive
-- preview, a direct PDF opens/downloads. Nothing is rewritten.
--
-- RLS follows the same pattern as the other admin-managed tables
-- (toppers, faculty, news_posts, ...): public read + anon write.
-- Like them, "anon write" means the admin password gates only the
-- panel UI, not the data itself.

create table if not exists publications (
  id uuid primary key default gen_random_uuid(),
  college_id uuid,
  title text not null,
  category text not null default 'newsletter', -- 'newsletter' | 'magazine' | 'prospectus'
  year int,                                    -- e.g. 2026
  issue text,                                  -- e.g. 'Vol 1, Issue 2' (optional)
  description text,                           -- short description (optional)
  file_url text not null,                     -- PDF URL or Google Drive share link, stored as-is
  cover_url text,                             -- optional cover image (R2 upload or URL)
  display_order int not null default 0,       -- order inside its category
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table publications enable row level security;

drop policy if exists "public read" on publications;
create policy "public read" on publications for select using (true);

drop policy if exists "anon write" on publications;
create policy "anon write" on publications for all using (true) with check (true);

create index if not exists publications_category_idx on publications (category, display_order);
