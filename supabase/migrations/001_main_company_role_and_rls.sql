-- Dizoora Property Management: Main Company Role & Row-Level Security Schema
-- Ready to apply when connecting a live Supabase project.

-- 1. Role enum / check constraint supporting all 4 roles
do $$
begin
  if not exists (select 1 from pg_type where typname = 'dizoora_role') then
    create type public.dizoora_role as enum (
      'main_company',
      'owner',
      'company',
      'staff'
    );
  end if;
end $$;

-- 2. Organizations (Main Companies & Maintenance Companies)
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  org_type text not null check (org_type in ('main_company', 'maintenance_company')),
  city text,
  created_at timestamptz not null default now()
);

-- 3. User profiles linked to auth.users
create table if not exists public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid references public.organizations (id) on delete set null,
  role public.dizoora_role not null,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_profiles_org_role
  on public.user_profiles (organization_id, role);

-- 4. Property Owners managed by a Main Company
create table if not exists public.property_owners (
  id uuid primary key default gen_random_uuid(),
  main_company_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create index if not exists idx_property_owners_main_company
  on public.property_owners (main_company_id);

-- 5. Properties linked to Main Company & Property Owner
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  main_company_id uuid not null references public.organizations (id) on delete cascade,
  owner_id uuid not null references public.property_owners (id) on delete restrict,
  name text not null,
  location text not null,
  units integer not null default 1 check (units > 0),
  monthly_rent_pkr bigint not null default 0 check (monthly_rent_pkr >= 0),
  status text not null default 'Occupied',
  created_at timestamptz not null default now()
);

create index if not exists idx_properties_main_company_owner
  on public.properties (main_company_id, owner_id);

-- 6. Maintenance Requests created by Main Company / Owner and assigned to Maintenance Company
create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  main_company_id uuid not null references public.organizations (id) on delete cascade,
  property_id uuid not null references public.properties (id) on delete cascade,
  maintenance_company_id uuid references public.organizations (id) on delete set null,
  title text not null,
  priority text not null default 'Normal' check (priority in ('Urgent', 'High', 'Normal', 'Low')),
  status text not null default 'Pending' check (status in ('Pending', 'Scheduled', 'In Progress', 'Completed')),
  estimated_cost_pkr bigint not null default 0,
  report_approved boolean not null default false,
  approved_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_maintenance_requests_company_status
  on public.maintenance_requests (main_company_id, maintenance_company_id, status);

-- 7. Helper function for RLS (evaluates once per statement)
create or replace function public.current_user_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.user_profiles where id = auth.uid()
$$;

create or replace function public.current_user_role()
returns public.dizoora_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.user_profiles where id = auth.uid()
$$;

-- 8. Enable Row Level Security
alter table public.organizations enable row level security;
alter table public.user_profiles enable row level security;
alter table public.property_owners enable row level security;
alter table public.properties enable row level security;
alter table public.maintenance_requests enable row level security;

-- Main Company can only manage records belonging to its own organization_id
create policy main_company_owners_all on public.property_owners
  for all to authenticated
  using (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  )
  with check (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  );

create policy main_company_properties_all on public.properties
  for all to authenticated
  using (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  )
  with check (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  );

create policy main_company_requests_all on public.maintenance_requests
  for all to authenticated
  using (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  )
  with check (
    public.current_user_role() = 'main_company'
    and main_company_id = public.current_user_org_id()
  );

-- Maintenance Company can only view/update requests assigned to its organization_id
create policy maintenance_company_assigned_requests on public.maintenance_requests
  for select to authenticated
  using (
    public.current_user_role() = 'company'
    and maintenance_company_id = public.current_user_org_id()
  );

