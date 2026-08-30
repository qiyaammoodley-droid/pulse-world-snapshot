import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function fetchEarthquakes() {
  const url =
    'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson';

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`USGS request failed: ${response.status}`);
  }

  const data = await response.json();

  const rows = data.features.map((feature) => ({
    id: String(feature.id),
    magnitude: feature.properties.mag ?? 0,
    place: feature.properties.place ?? 'Unknown location',
    latitude: feature.geometry?.coordinates?.[1] ?? null,
    longitude: feature.geometry?.coordinates?.[0] ?? null,
    depth_km: feature.geometry?.coordinates?.[2] ?? null,
    event_time: new Date(feature.properties.time).toISOString(),
    url: feature.properties.url ?? null,
    fetched_at: new Date().toISOString()
  }));

  if (rows.length === 0) return;

  const { error } = await supabase
    .from('earthquakes')
    .upsert(rows, { onConflict: 'id' });

  if (error) throw error;

  console.log(`Earthquakes upserted: ${rows.length}`);
}

const locations = [
  { name: 'Johannesburg', latitude: -26.2041, longitude: 28.0473 },
  { name: 'London', latitude: 51.5074, longitude: -0.1278 },
  { name: 'New York', latitude: 40.7128, longitude: -74.0060 },
  { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503 }
];

async function fetchWeather() {
  for (const location of locations) {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', location.latitude);
    url.searchParams.set('longitude', location.longitude);
    url.searchParams.set('current', 'temperature_2m,wind_speed_10m,weather_code');
    url.searchParams.set('timezone', 'UTC');

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Open-Meteo request failed for ${location.name}: ${response.status}`);
    }

    const data = await response.json();

    const row = {
      location_name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      temperature_c: data.current?.temperature_2m ?? null,
      wind_speed_kmh: data.current?.wind_speed_10m ?? null,
      weather_code: data.current?.weather_code ?? null,
      observed_at: data.current?.time
        ? new Date(data.current.time).toISOString()
        : null,
      fetched_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from('weather')
      .upsert(row, { onConflict: 'location_name' });

    if (error) throw error;

    console.log(`Weather updated: ${location.name}`);
  }
}

async function main() {
  console.log('Starting Pulse data fetch...');
  await fetchEarthquakes();
  await fetchWeather();
  console.log('Pulse data fetch complete.');
}

main().catch((error) => {
  console.error('Fetch failed:', error.message);
  process.exit(1);
});
