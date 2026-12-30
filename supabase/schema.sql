-- CVCraft database. Run once in the Supabase SQL editor (safe to run again).

create table if not exists public.cvs (
  user_id    uuid    not null default auth.uid() references auth.users on delete cascade,
  id         text    not null check (char_length(id) between 1 and 64),
  name       text    not null default '' check (char_length(name) <= 200),
  data       jsonb   not null default '{}'::jsonb,
  design     jsonb   not null default '{}'::jsonb,
  updated_ms bigint  not null,
  deleted    boolean not null default false,
  primary key (user_id, id),
  constraint cv_size check (octet_length(data::text) + octet_length(design::text) <= 2500000)
);

-- Row level security: a signed-in person can only ever read or write their own CVs.
alter table public.cvs enable row level security;
revoke all on public.cvs from anon, authenticated;
grant select, insert, update on public.cvs to authenticated;

drop policy if exists "read own cvs" on public.cvs;
drop policy if exists "add own cvs" on public.cvs;
drop policy if exists "change own cvs" on public.cvs;
create policy "read own cvs"   on public.cvs for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own cvs"    on public.cvs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own cvs" on public.cvs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- An older copy from another device never overwrites a newer one.
create or replace function public.keep_newest_cv() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.updated_ms < old.updated_ms then return null; end if;
  return new;
end $$;
drop trigger if exists keep_newest_cv on public.cvs;
create trigger keep_newest_cv before update on public.cvs for each row execute function public.keep_newest_cv();

-- At most 300 rows per account (deleted ones included).
create or replace function public.limit_cvs() returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.cvs where user_id = new.user_id and id = new.id)
     and (select count(*) from public.cvs where user_id = new.user_id) >= 300 then
    raise exception 'CV limit reached';
  end if;
  return new;
end $$;
drop trigger if exists limit_cvs on public.cvs;
create trigger limit_cvs before insert on public.cvs for each row execute function public.limit_cvs();

-- Emails sent, to stop abuse. No policies: nobody can read or change this table directly.
create table if not exists public.email_sends (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  sent_at timestamptz not null default now()
);
create index if not exists email_sends_recent on public.email_sends (sent_at, user_id);
create index if not exists email_sends_user on public.email_sends (user_id);
alter table public.email_sends enable row level security;
revoke all on public.email_sends from anon, authenticated;

-- Returns true and records the send when the signed-in, confirmed user is within limits:
-- 5 an hour and 15 a day each, 400 a day for the whole site (Gmail allows about 500).
create or replace function public.claim_email_send() returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from auth.users where id = me and email_confirmed_at is not null) then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtext('cvcraft-email'));
  if (select count(*) from public.email_sends where user_id = me and sent_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.email_sends where user_id = me and sent_at > now() - interval '1 day') >= 15
     or (select count(*) from public.email_sends where sent_at > now() - interval '1 day') >= 400 then
    return false;
  end if;
  insert into public.email_sends (user_id) values (me);
  return true;
end $$;
revoke all on function public.claim_email_send() from public, anon;
grant execute on function public.claim_email_send() to authenticated;

-- With "Confirm email" off, someone could open a password account with another person's address and wait.
-- When the real owner signs in with Google or Facebook, that password and its sessions are removed.
create or replace function public.secure_google_link() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.provider <> 'email' and exists (select 1 from auth.identities where user_id = new.user_id and provider = 'email') then
    update auth.users set encrypted_password = null where id = new.user_id;
    delete from auth.sessions where user_id = new.user_id;
  end if;
  return new;
end $$;
revoke all on function public.secure_google_link() from public, anon, authenticated;
drop trigger if exists secure_google_link on auth.identities;
create trigger secure_google_link after insert on auth.identities for each row execute function public.secure_google_link();

-- One profile row per account, filled in from the sign-in provider.
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  email      text,
  full_name  text,
  avatar_url text,
  provider   text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);

create or replace function public.save_profile() returns trigger language plpgsql security definer set search_path = '' as $$
declare meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, email, full_name, avatar_url, provider)
  values (new.id, new.email, left(coalesce(meta->>'full_name', meta->>'name'), 200),
          left(coalesce(meta->>'avatar_url', meta->>'picture'), 2000), new.raw_app_meta_data->>'provider')
  on conflict (id) do update set email = excluded.email, full_name = excluded.full_name,
    avatar_url = excluded.avatar_url, updated_at = now();
  return new;
end $$;
revoke all on function public.save_profile() from public, anon, authenticated;
drop trigger if exists save_profile on auth.users;
create trigger save_profile after insert or update of email, raw_user_meta_data on auth.users for each row execute function public.save_profile();

insert into public.profiles (id, email, full_name, avatar_url, provider)
select id, email, left(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'), 200),
       left(coalesce(raw_user_meta_data->>'avatar_url', raw_user_meta_data->>'picture'), 2000), raw_app_meta_data->>'provider'
from auth.users on conflict (id) do nothing;

-- Lets people erase their own account. Profile, CVs and send records go with it.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
