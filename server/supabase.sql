-- Esquema de NeonWave para Supabase (aplícalo en el proyecto que elijas)
create table if not exists public.nw_songs (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.nw_playlists (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists nw_songs_user_idx on public.nw_songs(user_id);
create index if not exists nw_playlists_user_idx on public.nw_playlists(user_id);

alter table public.nw_songs enable row level security;
alter table public.nw_playlists enable row level security;

create policy "songs: solo el dueño" on public.nw_songs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "playlists: solo el dueño" on public.nw_playlists for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
