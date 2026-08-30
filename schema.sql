-- PULSE DATABASE SCHEMA
-- Run this in the Supabase SQL Editor.

create table if not exists earthquakes (
  id text primary key,
  magnitude numeric(4,2) not null,
  place text not null,
  latitude double precision,
  longitude double precision,
  depth_km numeric(8,2),
  event_time timestamptz not null,
  url text,
  fetched_at timestamptz not null default now()
);

create table if not exists weather (
  location_name text primary key,
  latitude double precision not null,
  longitude double precision not null,
  temperature_c numeric(5,2),
  wind_speed_kmh numeric(6,2),
  weather_code integer,
  observed_at timestamptz,
  fetched_at timestamptz not null default now()
);

-- Allow the public webpage to read the data.
alter table earthquakes enable row level security;
alter table weather enable row level security;

drop policy if exists "Public can read earthquakes" on earthquakes;
create policy "Public can read earthquakes"
on earthquakes for select
to anon, authenticated
using (true);

drop policy if exists "Public can read weather" on weather;
create policy "Public can read weather"
on weather for select
to anon, authenticated
using (true);

-- The server-side fetch script uses the service-role key,
-- so it can perform UPSERTs without exposing that key in the browser.

create index if not exists earthquakes_event_time_idx
on earthquakes (event_time desc);

create index if not exists earthquakes_magnitude_idx
on earthquakes (magnitude desc);
