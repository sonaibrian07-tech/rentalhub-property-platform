create extension if not exists pgcrypto;

create type user_role as enum ('CLIENT','LANDLORD','AGENT','TECHSTATION');
create type property_status as enum ('PENDING','APPROVED','REJECTED','SUSPENDED');
create type communication_status as enum ('INITIATED','CONNECTED','ENDED','MISSED','RECORDED');

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  phone text,
  password_hash text not null,
  role user_role not null default 'CLIENT',
  verified boolean not null default false,
  suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text,
  property_type text not null,
  address text not null,
  town text not null,
  province text,
  latitude double precision,
  longitude double precision,
  price numeric(12,2) not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  status property_status not null default 'PENDING',
  listing_fee_paid boolean not null default false,
  listing_fee_amount numeric(12,2) not null default 5,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create table if not exists viewings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  client_id uuid not null references users(id) on delete cascade,
  requested_at timestamptz not null default now(),
  scheduled_at timestamptz,
  status text not null default 'REQUESTED'
);

create table if not exists communications (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete set null,
  caller_id uuid not null references users(id) on delete cascade,
  owner_id uuid not null references users(id) on delete cascade,
  kind text not null,
  status communication_status not null default 'INITIATED',
  recording_url text,
  duration_seconds integer,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  property_id uuid references properties(id) on delete set null,
  provider text not null,
  provider_reference text,
  amount numeric(12,2) not null,
  currency text not null default 'USD',
  status text not null default 'PENDING',
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists properties_status_idx on properties(status);
create index if not exists properties_location_idx on properties(town, province);
