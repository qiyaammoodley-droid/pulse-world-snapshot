# Pulse Table Design Explanation

I designed the database around the information the webpage actually needs rather than copying every field returned by the APIs. The `earthquakes` table uses the USGS earthquake ID as its primary key because that ID uniquely identifies an event and makes UPSERT straightforward. It stores the magnitude, location description, latitude, longitude, depth, event time and USGS link, which are the useful fields needed to display and filter earthquake activity. The `weather` table uses the location name as its primary key because the dashboard tracks one current reading for each configured city. It stores the coordinates, temperature, wind speed, weather code and observation time. Both tables also have a `fetched_at` timestamp so it is possible to see when the data was stored. This keeps the database smaller and easier to understand while still containing everything required by the dashboard.

## How UPSERT avoids duplicates

The fetch script uses Supabase's `upsert()` operation. For earthquakes, `id` is the conflict column, so an earthquake already stored with the same USGS ID is updated instead of inserted a second time. For weather, `location_name` is the conflict column, so the current reading for a city is updated instead of creating repeated rows.

This follows the activity requirement that UPSERT means: update an existing row when its unique identifier already exists, otherwise add it as a new row.
