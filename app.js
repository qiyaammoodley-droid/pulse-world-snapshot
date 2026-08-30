const SUPABASE_URL = 'https://gvzchsljlapacuwlulch.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_pjM0kZfP1nxFxI0fLMj_oA_zxuY8-YH';

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

const weatherGrid = document.getElementById('weatherGrid');
const earthquakeList = document.getElementById('earthquakeList');
const magnitudeFilter = document.getElementById('magnitudeFilter');

let earthquakes = [];

const weatherLabels = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Heavy rain showers',
  95: 'Thunderstorm'
};

function renderWeather(rows) {
  if (!rows.length) {
    weatherGrid.innerHTML = '<p>No weather data available.</p>';
    return;
  }

  weatherGrid.innerHTML = rows.map((item) => `
    <article class="weather-card">
      <h3>${item.location_name}</h3>
      <div class="temperature">${item.temperature_c ?? '--'}°C</div>
      <p>${weatherLabels[item.weather_code] || 'Current conditions'}</p>
      <small>Wind: ${item.wind_speed_kmh ?? '--'} km/h</small>
    </article>
  `).join('');
}

function renderEarthquakes() {
  const minimum = Number(magnitudeFilter.value);
  const filtered = earthquakes.filter((item) => Number(item.magnitude) >= minimum);

  if (!filtered.length) {
    earthquakeList.innerHTML = '<p>No earthquakes match this filter.</p>';
    return;
  }

  earthquakeList.innerHTML = filtered.map((item) => `
    <article class="earthquake-card">
      <div class="magnitude">${Number(item.magnitude).toFixed(1)}</div>
      <div class="quake-info">
        <h3>${item.place}</h3>
        <p>${new Date(item.event_time).toLocaleString()}</p>
        <small>Depth: ${item.depth_km ?? '--'} km</small>
      </div>
      ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener">USGS ↗</a>` : ''}
    </article>
  `).join('');
}

async function loadData() {
  const { data: weather, error: weatherError } = await client
    .from('weather')
    .select('*')
    .order('location_name');

  if (weatherError) {
    weatherGrid.innerHTML = `<p class="error">Weather error: ${weatherError.message}</p>`;
  } else {
    renderWeather(weather);
  }

  const { data: quakeData, error: quakeError } = await client
    .from('earthquakes')
    .select('*')
    .order('event_time', { ascending: false })
    .limit(100);

  if (quakeError) {
    earthquakeList.innerHTML = `<p class="error">Earthquake error: ${quakeError.message}</p>`;
  } else {
    earthquakes = quakeData || [];
    renderEarthquakes();
  }
}

magnitudeFilter.addEventListener('change', renderEarthquakes);
loadData();
