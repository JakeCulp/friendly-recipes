create extension if not exists "pgcrypto";

create table recipes (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Untitled Recipe',
  body text not null default '',
  image_url text,
  submitted_by text not null,
  canvas_x double precision not null,
  canvas_y double precision not null,
  created_at timestamptz not null default now(),
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, ''))
  ) stored
);

create index recipes_fts_idx on recipes using gin (fts);
create index recipes_created_at_idx on recipes (created_at desc);

alter table recipes enable row level security;

create policy "Public read access"
  on recipes
  for select
  using (true);

insert into storage.buckets (id, name, public)
values ('recipe-images', 'recipe-images', true)
on conflict (id) do update set public = excluded.public;

create policy "Public read recipe images"
  on storage.objects
  for select
  using (bucket_id = 'recipe-images');
