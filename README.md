# saransrini

## Drawing uploads

Create a public Supabase Storage bucket named `portfolio-images` (or set `SUPABASE_STORAGE_BUCKET` to your chosen bucket name). New uploads use `photography/` and `drawing/` folders within that bucket. Existing photos uploaded before this change continue to load from the old `photography` bucket; no manual migration is needed.

Drawing uploads use a separate `drawings` table. Run this once in the Supabase SQL Editor to enable the Drawing dashboard tab:

```sql
create table if not exists public.drawings (
  id text primary key,
  image_path text not null unique,
  title text not null check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.drawings enable row level security;
grant select, insert, delete on public.drawings to service_role;
```

## Movies dashboard

Movies use the same public `portfolio-images` bucket under a `movies/` folder. Run this once in the Supabase SQL Editor to save movie names, descriptions, and poster paths:

```sql
create table if not exists public.movies (
  id text primary key,
  image_path text not null unique,
  title text not null check (char_length(title) between 1 and 80),
  description text not null check (char_length(description) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.movies enable row level security;
grant select, insert, delete on public.movies to service_role;
```

The bundled Meiyazhagan poster is shown even before the first database movie is added.

