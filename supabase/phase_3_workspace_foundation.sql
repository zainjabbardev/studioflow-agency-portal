-- StudioFlow Phase 3 — Workspace foundation
-- Run this first in the Supabase SQL Editor after creating a Supabase project.

create extension if not exists pgcrypto;

do $$
begin
  create type public.organization_role as enum ('owner', 'admin', 'member');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  slug text not null unique
    check (char_length(slug) between 3 and 48)
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null
    constraint organization_members_organization_id_fkey
    references public.organizations(id) on delete cascade,
  user_id uuid not null
    constraint organization_members_user_id_fkey
    references public.profiles(id) on delete cascade,
  role public.organization_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index if not exists organization_members_user_id_idx
  on public.organization_members(user_id);

create index if not exists organizations_owner_id_idx
  on public.organizations(owner_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;

create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists set_organizations_updated_at on public.organizations;

create trigger set_organizations_updated_at
before update on public.organizations
for each row
execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

insert into public.profiles (id, full_name)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', '')
from auth.users
on conflict (id) do nothing;

create or replace function public.is_organization_member(
  target_organization_id uuid
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = (select auth.uid())
  );
$$;

create or replace function public.is_organization_admin(
  target_organization_id uuid
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_organization_id
      and user_id = (select auth.uid())
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.create_organization_with_owner(
  workspace_name text,
  workspace_slug text
)
returns public.organizations
language plpgsql
security definer
set search_path = public
as $$
declare
  created_organization public.organizations;
  normalized_name text := btrim(coalesce(workspace_name, ''));
  normalized_slug text := lower(btrim(coalesce(workspace_slug, '')));
begin
  if auth.uid() is null then
    raise exception using message = 'You must be signed in.';
  end if;

  if char_length(normalized_name) < 2
    or char_length(normalized_name) > 80 then
    raise exception using message = 'Workspace name must be 2 to 80 characters.';
  end if;

  if char_length(normalized_slug) < 3
    or char_length(normalized_slug) > 48
    or normalized_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception using message = 'Use a valid workspace URL.';
  end if;

  insert into public.organizations (name, slug, owner_id)
  values (normalized_name, normalized_slug, auth.uid())
  returning * into created_organization;

  insert into public.organization_members (
    organization_id,
    user_id,
    role
  )
  values (
    created_organization.id,
    auth.uid(),
    'owner'
  );

  update public.profiles
  set onboarding_completed_at = coalesce(onboarding_completed_at, now())
  where id = auth.uid();

  return created_organization;
exception
  when unique_violation then
    raise exception using message = 'This workspace URL is already taken.';
end;
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists organizations_select_member on public.organizations;
drop policy if exists organizations_update_admin on public.organizations;
drop policy if exists memberships_select_relevant on public.organization_members;

create policy profiles_select_own
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy organizations_select_member
on public.organizations
for select
to authenticated
using (public.is_organization_member(id));

create policy organizations_update_admin
on public.organizations
for update
to authenticated
using (public.is_organization_admin(id))
with check (public.is_organization_admin(id));

create policy memberships_select_relevant
on public.organization_members
for select
to authenticated
using (
  user_id = (select auth.uid())
  or public.is_organization_admin(organization_id)
);

grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;
grant select, update on public.organizations to authenticated;
grant select on public.organization_members to authenticated;

revoke all on function public.is_organization_member(uuid) from public;
revoke all on function public.is_organization_admin(uuid) from public;
revoke all on function public.create_organization_with_owner(text, text) from public;

grant execute on function public.is_organization_member(uuid) to authenticated;
grant execute on function public.is_organization_admin(uuid) to authenticated;
grant execute on function public.create_organization_with_owner(text, text)
  to authenticated;
