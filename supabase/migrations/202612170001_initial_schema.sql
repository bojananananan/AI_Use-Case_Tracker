-- Shared data model for the AI Use-Case Tracker.
create extension if not exists pgcrypto;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  department_id uuid references public.departments(id) on delete set null,
  role text not null default 'employee' check (role in ('employee', 'manager')),
  created_at timestamptz not null default now()
);

create table if not exists public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  problem text not null,
  ai_tool text not null check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id uuid not null references public.departments(id),
  hours_saved_per_week numeric(8, 2) not null default 0 check (hours_saved_per_week >= 0),
  status text not null default 'Idea' check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists use_cases_user_id_idx on public.use_cases(user_id);
create index if not exists use_cases_status_idx on public.use_cases(status);
create index if not exists use_cases_department_id_idx on public.use_cases(department_id);

insert into public.departments (name) values
  ('Sales'), ('Marketing'), ('Finance'), ('People'), ('Operations'), ('IT')
on conflict (name) do nothing;

create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'manager'
  );
$$;

create or replace function public.create_employee_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_department uuid;
  requested_name text;
begin
  requested_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  begin
    requested_department := nullif(new.raw_user_meta_data ->> 'department_id', '')::uuid;
  exception when invalid_text_representation then
    requested_department := null;
  end;

  insert into public.profiles (id, full_name, department_id, role)
  values (new.id, requested_name, requested_department, 'employee');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.create_employee_profile();

create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and new.role is distinct from old.role then
    raise exception 'Profile roles can only be changed by an administrator.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_role_is_admin_only on public.profiles;
create trigger profiles_role_is_admin_only
  before update on public.profiles
  for each row execute function public.guard_profile_role();

create or replace function public.guard_use_case_updates()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'The author of a use case cannot be changed.' using errcode = '42501';
  end if;

  if current_user_id is null then
    new.updated_at := now();
    return new;
  end if;

  if public.is_manager() then
    -- On another employee's row, managers may change review fields only.
    if old.user_id <> current_user_id and (
      new.title is distinct from old.title or
      new.problem is distinct from old.problem or
      new.ai_tool is distinct from old.ai_tool or
      new.department_id is distinct from old.department_id or
      new.hours_saved_per_week is distinct from old.hours_saved_per_week
    ) then
      raise exception 'Managers may only edit status and comment on another employee''s use case.' using errcode = '42501';
    end if;
  else
    if old.user_id <> current_user_id then
      raise exception 'You can only edit your own use cases.' using errcode = '42501';
    end if;
    if new.status is distinct from old.status or new.manager_comment is distinct from old.manager_comment then
      raise exception 'Employees cannot change status or manager comments.' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists use_cases_guard_updates on public.use_cases;
create trigger use_cases_guard_updates
  before update on public.use_cases
  for each row execute function public.guard_use_case_updates();

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;

drop policy if exists "Public department directory" on public.departments;
create policy "Public department directory"
  on public.departments for select to anon, authenticated using (true);

drop policy if exists "Users read own profile or managers read all" on public.profiles;
create policy "Users read own profile or managers read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_manager()));

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Read own use cases or all as manager" on public.use_cases;
create policy "Read own use cases or all as manager"
  on public.use_cases for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));

drop policy if exists "Create own use cases as idea" on public.use_cases;
create policy "Create own use cases as idea"
  on public.use_cases for insert to authenticated
  with check (
    user_id = (select auth.uid()) and
    status = 'Idea' and
    manager_comment is null
  );

drop policy if exists "Update own use cases or review as manager" on public.use_cases;
create policy "Update own use cases or review as manager"
  on public.use_cases for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()))
  with check (user_id = (select auth.uid()) or (select public.is_manager()));

drop policy if exists "Delete own use cases" on public.use_cases;
create policy "Delete own use cases"
  on public.use_cases for delete to authenticated
  using (user_id = (select auth.uid()));

grant usage on schema public to authenticated;
grant select on public.departments to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;
grant execute on function public.is_manager() to authenticated;
