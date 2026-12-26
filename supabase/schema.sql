create table public.cv_backups (
  user_id uuid primary key references auth.users on delete cascade,
  cvs jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.cv_backups enable row level security;
create policy "own rows" on public.cv_backups for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
