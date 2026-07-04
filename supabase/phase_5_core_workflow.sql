-- StudioFlow Phase 5 — Core workflow
-- Run this AFTER the Phase 3 workspace foundation script.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null
    references public.organizations(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 120),
  contact_name text,
  email text,
  phone text,
  status text not null default 'lead'
    check (status in ('lead', 'active', 'inactive')),
  notes text,
  created_by uuid not null
    references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null
    references public.organizations(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 140),
  description text,
  status text not null default 'planning'
    check (status in ('planning', 'active', 'on_hold', 'completed')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  due_date date,
  created_by uuid not null
    references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null
    references public.organizations(id) on delete cascade,
  project_id uuid not null
    references public.projects(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 160),
  description text,
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'completed')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  due_date date,
  created_by uuid not null
    references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null
    references public.organizations(id) on delete cascade,
  project_id uuid not null
    references public.projects(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 160),
  description text,
  status text not null default 'draft'
    check (status in ('draft', 'in_review', 'changes_requested', 'approved')),
  due_date date,
  created_by uuid not null
    references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_organization_id_idx
  on public.clients(organization_id);

create index if not exists projects_organization_id_idx
  on public.projects(organization_id);

create index if not exists projects_client_id_idx
  on public.projects(client_id);

create index if not exists tasks_organization_id_idx
  on public.tasks(organization_id);

create index if not exists tasks_project_id_idx
  on public.tasks(project_id);

create index if not exists deliverables_organization_id_idx
  on public.deliverables(organization_id);

create index if not exists deliverables_project_id_idx
  on public.deliverables(project_id);

create or replace function public.ensure_project_client_workspace()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  client_organization_id uuid;
begin
  if new.client_id is null then
    return new;
  end if;

  select organization_id
  into client_organization_id
  from public.clients
  where id = new.client_id;

  if client_organization_id is null
    or client_organization_id <> new.organization_id then
    raise exception using message = 'A project client must belong to the same workspace.';
  end if;

  return new;
end;
$$;

create or replace function public.ensure_project_workspace_match()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  project_organization_id uuid;
begin
  select organization_id
  into project_organization_id
  from public.projects
  where id = new.project_id;

  if project_organization_id is null
    or project_organization_id <> new.organization_id then
    raise exception using message = 'This record must belong to the same workspace as its project.';
  end if;

  return new;
end;
$$;

drop trigger if exists ensure_project_client_workspace_trigger on public.projects;

create trigger ensure_project_client_workspace_trigger
before insert or update of client_id, organization_id
on public.projects
for each row
execute function public.ensure_project_client_workspace();

drop trigger if exists ensure_task_workspace_match_trigger on public.tasks;

create trigger ensure_task_workspace_match_trigger
before insert or update of project_id, organization_id
on public.tasks
for each row
execute function public.ensure_project_workspace_match();

drop trigger if exists ensure_deliverable_workspace_match_trigger on public.deliverables;

create trigger ensure_deliverable_workspace_match_trigger
before insert or update of project_id, organization_id
on public.deliverables
for each row
execute function public.ensure_project_workspace_match();

drop trigger if exists set_clients_updated_at on public.clients;

create trigger set_clients_updated_at
before update on public.clients
for each row
execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;

create trigger set_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;

create trigger set_tasks_updated_at
before update on public.tasks
for each row
execute function public.set_updated_at();

drop trigger if exists set_deliverables_updated_at on public.deliverables;

create trigger set_deliverables_updated_at
before update on public.deliverables
for each row
execute function public.set_updated_at();

alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.deliverables enable row level security;

drop policy if exists clients_select_member on public.clients;
drop policy if exists clients_insert_member on public.clients;
drop policy if exists clients_update_member on public.clients;
drop policy if exists clients_delete_member on public.clients;

create policy clients_select_member
on public.clients
for select
to authenticated
using (public.is_organization_member(organization_id));

create policy clients_insert_member
on public.clients
for insert
to authenticated
with check (
  public.is_organization_member(organization_id)
  and created_by = (select auth.uid())
);

create policy clients_update_member
on public.clients
for update
to authenticated
using (public.is_organization_member(organization_id))
with check (public.is_organization_member(organization_id));

create policy clients_delete_member
on public.clients
for delete
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists projects_select_member on public.projects;
drop policy if exists projects_insert_member on public.projects;
drop policy if exists projects_update_member on public.projects;
drop policy if exists projects_delete_member on public.projects;

create policy projects_select_member
on public.projects
for select
to authenticated
using (public.is_organization_member(organization_id));

create policy projects_insert_member
on public.projects
for insert
to authenticated
with check (
  public.is_organization_member(organization_id)
  and created_by = (select auth.uid())
);

create policy projects_update_member
on public.projects
for update
to authenticated
using (public.is_organization_member(organization_id))
with check (public.is_organization_member(organization_id));

create policy projects_delete_member
on public.projects
for delete
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists tasks_select_member on public.tasks;
drop policy if exists tasks_insert_member on public.tasks;
drop policy if exists tasks_update_member on public.tasks;
drop policy if exists tasks_delete_member on public.tasks;

create policy tasks_select_member
on public.tasks
for select
to authenticated
using (public.is_organization_member(organization_id));

create policy tasks_insert_member
on public.tasks
for insert
to authenticated
with check (
  public.is_organization_member(organization_id)
  and created_by = (select auth.uid())
);

create policy tasks_update_member
on public.tasks
for update
to authenticated
using (public.is_organization_member(organization_id))
with check (public.is_organization_member(organization_id));

create policy tasks_delete_member
on public.tasks
for delete
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists deliverables_select_member on public.deliverables;
drop policy if exists deliverables_insert_member on public.deliverables;
drop policy if exists deliverables_update_member on public.deliverables;
drop policy if exists deliverables_delete_member on public.deliverables;

create policy deliverables_select_member
on public.deliverables
for select
to authenticated
using (public.is_organization_member(organization_id));

create policy deliverables_insert_member
on public.deliverables
for insert
to authenticated
with check (
  public.is_organization_member(organization_id)
  and created_by = (select auth.uid())
);

create policy deliverables_update_member
on public.deliverables
for update
to authenticated
using (public.is_organization_member(organization_id))
with check (public.is_organization_member(organization_id));

create policy deliverables_delete_member
on public.deliverables
for delete
to authenticated
using (public.is_organization_member(organization_id));

grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.deliverables to authenticated;
