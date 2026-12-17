# saransrini

Personal portfolio for Saransriniv, AI Engineer at Gantec.ai.

Built with Next.js, TypeScript, and Tailwind CSS. Features selected projects, expandable project details, and a responsive monochrome layout.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```sh
npm run build
npm start
```

## Content

Edit `src/app/page.tsx` for the introduction, projects, writing, and contact information. Update metadata in `src/app/layout.tsx` and styles in `src/app/globals.css`.

Featured projects: Work Near Me, Whyer, and Whis V2. The avatar, writing samples, and contact information are placeholders awaiting personalization.

## Photography dashboard

Open `/saransriniv` to manage photos in the Photography carousel. Copy `.env.example` to `.env.local`, set a unique `DASHBOARD_PASSWORD` with at least 12 characters, and restart the server. `DASHBOARD_SECRET` is optional; when omitted, the password also signs dashboard sessions.

Photography uploads use Supabase Database and Storage so they persist across deploys and work on serverless hosts. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `SUPABASE_STORAGE_BUCKET` in `.env.local` and in your deployment environment. Keep the service role key server-only and never expose it as a `NEXT_PUBLIC_` variable.

In Supabase, create a **public** Storage bucket named `photography` (or your configured bucket name). Then run this SQL in the Supabase SQL Editor:

```sql
create table if not exists public.photography (
  id text primary key,
  image_path text not null unique,
  title text not null check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.photography enable row level security;
```

The app accesses this table and bucket from server routes using the service role key; no public database policies are required. Keep the dashboard password and signing secret strong, and set all values in the production host before deploying.
