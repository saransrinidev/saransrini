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

