create extension if not exists btree_gist;

create table if not exists public.booking_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.confirmed_reservations (
  id uuid primary key default gen_random_uuid(),
  car_slug text not null,
  pickup_date date not null,
  return_date date not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  constraint valid_reservation_dates check (return_date >= pickup_date),
  constraint no_overlapping_car_reservations exclude using gist (
    car_slug with =,
    daterange(pickup_date, return_date, '[]') with &&
  ) where (status = 'confirmed')
);

alter table public.booking_staff enable row level security;
alter table public.confirmed_reservations enable row level security;

create policy "Staff can read own membership"
on public.booking_staff for select to authenticated
using (user_id = (select auth.uid()));

create policy "Staff can read reservations"
on public.confirmed_reservations for select to authenticated
using (exists (select 1 from public.booking_staff where user_id = (select auth.uid())));

create policy "Staff can add reservations"
on public.confirmed_reservations for insert to authenticated
with check (exists (select 1 from public.booking_staff where user_id = (select auth.uid())));

create policy "Staff can change reservations"
on public.confirmed_reservations for update to authenticated
using (exists (select 1 from public.booking_staff where user_id = (select auth.uid())))
with check (exists (select 1 from public.booking_staff where user_id = (select auth.uid())));

create policy "Staff can remove reservations"
on public.confirmed_reservations for delete to authenticated
using (exists (select 1 from public.booking_staff where user_id = (select auth.uid())));
