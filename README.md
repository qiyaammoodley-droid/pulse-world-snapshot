# Pulse - A Live World Snapshot Board

## Melsoft Academy Database Activity Submission

This project meets the required deliverables:
- Supabase database schema
- Script that fetches live data from 2 free APIs and saves it to Supabase
- Working webpage
- Filter for earthquakes with magnitude 4.0+
- Explanation of the table design

## Data sources
1. USGS Earthquake API
2. Open-Meteo Weather API

Both APIs are free and do not require user login/sign-up.

## Setup

### 1. Create the Supabase database
Open the Supabase SQL Editor and run `schema.sql`.

### 2. Configure the fetch script
Copy `.env.example` to `.env` and add:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key must only be used in the server-side fetch script. Never put it in the webpage.

### 3. Install and run
```bash
npm install
npm run fetch
```

The fetch script retrieves recent earthquakes from USGS and current weather for the configured locations from Open-Meteo, then uses UPSERT to avoid duplicates.

### 4. Run the webpage
For the browser page, copy the Supabase project URL and the public anon key into `app.js`, then serve the folder with any simple local server.

Example:
```bash
npx serve .
```

Open the displayed local address in a browser.

## Important
The supplied project contains placeholders for Supabase credentials for security. Replace them with your own project's values before running.
