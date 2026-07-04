-- Find Your Students — database schema
-- Run this in the Supabase SQL editor on a fresh project.

create extension if not exists "uuid-ossp";

-- ---------- Users ----------
-- Supabase auth.users already holds email/password. These tables extend it.

create table businesses (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  establishment_type text not null, -- 'hotel' | 'restaurant' | 'event_venue'
  address text not null,
  city text not null default 'Lyon',
  contact_phone text,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table students (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  school text not null default 'Institut Life',
  skills text[] not null default '{}',
  bio text,
  photo_url text,
  phone text,
  stripe_connect_account_id text,
  stripe_connect_onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Missions ----------

create type mission_status as enum ('open', 'accepted', 'completed', 'cancelled');

create table missions (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  role text not null, -- e.g. 'waiter', 'bartender', see lib/urgency.js ROLE_LABELS
  description text,
  starts_at timestamptz not null,
  duration_hours numeric not null check (duration_hours > 0),
  base_hourly_rate numeric not null check (base_hourly_rate > 0),
  final_pay numeric not null check (final_pay > 0), -- total pay to student, set at posting time
  requirements text,
  status mission_status not null default 'open',
  accepted_by uuid references students(id),
  accepted_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index missions_status_starts_at_idx on missions (status, starts_at);
create index missions_business_idx on missions (business_id);

-- ---------- Ratings ----------

create table ratings (
  id uuid primary key default uuid_generate_v4(),
  mission_id uuid not null references missions(id) on delete cascade,
  rater_type text not null check (rater_type in ('business', 'student')),
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (mission_id, rater_type)
);

-- ---------- Payments ----------

create table payments (
  id uuid primary key default uuid_generate_v4(),
  mission_id uuid not null references missions(id) on delete cascade,
  stripe_payment_intent_id text,
  gross_amount numeric not null,      -- what the business paid
  commission_amount numeric not null, -- platform's cut
  student_payout_amount numeric not null,
  status text not null default 'pending', -- 'pending' | 'paid' | 'failed'
  created_at timestamptz not null default now()
);

-- ---------- FCFS-safe accept function ----------
-- Wrap the accept in a single atomic statement so two students racing to
-- accept the same mission can't both succeed. Called via supabase.rpc().

create or replace function accept_mission(p_mission_id uuid, p_student_id uuid)
returns missions
language plpgsql
as $$
declare
  m missions;
begin
  update missions
  set status = 'accepted',
      accepted_by = p_student_id,
      accepted_at = now()
  where id = p_mission_id
    and status = 'open'
  returning * into m;

  if m.id is null then
    raise exception 'Mission is no longer available';
  end if;

  return m;
end;
$$;

-- ---------- Row Level Security ----------

alter table businesses enable row level security;
alter table students enable row level security;
alter table missions enable row level security;
alter table ratings enable row level security;
alter table payments enable row level security;

create policy "Businesses manage their own row" on businesses
  for all using (auth.uid() = id);

create policy "Students manage their own row" on students
  for all using (auth.uid() = id);

create policy "Public can read business profiles" on businesses
  for select using (true);

create policy "Public can read student profiles" on students
  for select using (true);

create policy "Anyone can read open/accepted missions" on missions
  for select using (true);

create policy "Business owns its missions" on missions
  for insert with check (auth.uid() = business_id);

create policy "Business updates its own missions" on missions
  for update using (auth.uid() = business_id or auth.uid() = accepted_by);

create policy "Involved parties can read ratings" on ratings
  for select using (true);

create policy "Involved parties can write ratings" on ratings
  for insert with check (true); -- refine with a join check once mission ownership matters

create policy "Involved parties can read payments" on payments
  for select using (true); -- refine to business/student join in v1.1
