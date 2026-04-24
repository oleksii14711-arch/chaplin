-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- Users (mirrors auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  phone text,
  role text not null default 'user' check (role in ('user','manager','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.cinemas (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  city text not null,
  address text not null,
  phone text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

create table if not exists public.halls (
  id uuid primary key default uuid_generate_v4(),
  cinema_id uuid not null references public.cinemas(id) on delete cascade,
  name text not null,
  rows int not null,
  cols int not null,
  created_at timestamptz not null default now()
);

create table if not exists public.hall_seats (
  id uuid primary key default uuid_generate_v4(),
  hall_id uuid not null references public.halls(id) on delete cascade,
  row int not null,
  col int not null,
  kind text not null default 'standard' check (kind in ('standard','vip','love')),
  unique (hall_id, row, col)
);

create table if not exists public.movie_genres (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null
);

create table if not exists public.movies (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  original_title text,
  description text,
  poster_url text,
  trailer_url text,
  duration_min int not null,
  rating numeric(3,1),
  age_rating text,
  release_date date,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.movie_to_genre (
  movie_id uuid references public.movies(id) on delete cascade,
  genre_id uuid references public.movie_genres(id) on delete cascade,
  primary key (movie_id, genre_id)
);

create table if not exists public.sessions (
  id uuid primary key default uuid_generate_v4(),
  movie_id uuid not null references public.movies(id) on delete restrict,
  hall_id uuid not null references public.halls(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  base_price_uah int not null check (base_price_uah >= 0),
  vip_price_uah int not null check (vip_price_uah >= 0),
  love_price_uah int not null check (love_price_uah >= 0),
  language text not null default 'UA',
  format text not null default '2D' check (format in ('2D','3D','IMAX')),
  is_cancelled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_sessions_starts_at on public.sessions(starts_at);
create index if not exists idx_sessions_movie on public.sessions(movie_id);
create index if not exists idx_sessions_hall on public.sessions(hall_id);

create table if not exists public.seat_holds (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  seat_id uuid not null references public.hall_seats(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  expires_at timestamptz not null,
  order_id uuid,
  created_at timestamptz not null default now(),
  unique (session_id, seat_id)
);
create index if not exists idx_holds_expires on public.seat_holds(expires_at);

create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete restrict,
  session_id uuid not null references public.sessions(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled','refunded')),
  total_uah int not null check (total_uah >= 0),
  liqpay_order_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists idx_orders_user on public.orders(user_id);

create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  seat_id uuid not null references public.hall_seats(id) on delete restrict,
  price_uah int not null check (price_uah >= 0),
  unique (order_id, seat_id)
);

-- Prevent double-sell on same session via trigger
create or replace function public.prevent_double_sell()
returns trigger language plpgsql as $$
declare
  sid uuid;
begin
  select o.session_id into sid from public.orders o where o.id = new.order_id;
  if exists (
    select 1
    from public.order_items oi
    join public.orders o2 on o2.id = oi.order_id
    where o2.session_id = sid
      and o2.status = 'paid'
      and oi.seat_id = new.seat_id
      and oi.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
  ) then
    raise exception 'Seat % already sold for session %', new.seat_id, sid;
  end if;
  return new;
end $$;

drop trigger if exists trg_prevent_double_sell on public.order_items;
create trigger trg_prevent_double_sell
before insert or update on public.order_items
for each row execute function public.prevent_double_sell();

create table if not exists public.tickets (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  seat_id uuid not null references public.hall_seats(id) on delete restrict,
  code text unique not null,
  qr_payload text not null,
  issued_at timestamptz not null default now(),
  unique (order_id, seat_id)
);

create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'liqpay',
  amount_uah int not null,
  status text not null check (status in ('pending','success','failure','reversed','refunded')),
  raw jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default uuid_generate_v4(),
  provider text not null,
  external_id text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, external_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Auto-create public.users on signup
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users(id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();
