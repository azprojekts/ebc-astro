# Khumbu route data

One source for every name, altitude and itinerary used by the tools (elevation profile, acclimatization
planner) and, from step 12.4, by the route pages, maps, GPX files and structured data.

| File | What it holds |
|---|---|
| `stops.json` | Villages, viewpoints, summits and passes: `id`, planner `code`, name, `alt` (the value the site shows) and coordinates. Kept small: the planner loads it in the browser |
| `evidence.json` | Why each `alt` is what it is, same ids: OSM element and `ele`, DEM sample, every published altitude with its sources, `note` and `review` |
| `segments.json` | Trail links between stops (`trail`, `glacier`, `pass`) and day hikes (`hike`); km and hours only where a source gives that exact stretch |
| `routes.json` | Day-by-day plans (`classic` is live; `gokyo`, `gokyo-cho-la-ebc` and Alberts's own `author-trip` are drafts), with published km and hours per day. `start` is where day 0 begins if it ends elsewhere; `via` lists places passed on the way (a pass, the start of a day hike) |
| `sources.json` | Every source referenced above, with URL and check date |
| `pages.json` | Route pages and the existing pages they sit next to: slug, status, parent (breadcrumb) and the search queries each page owns. A query may belong to one page only; a planned slug may not be taken by a post, category, tool, redirect or `public/` folder |
| `tag-targets.json` | Route-related tags: the 301 target used when tag pages close (Ahrefs step 10, `interim`) and the route page that replaces it in step 12.10 (`final`, the same `_redirects` line edited, never a second hop) |

Rules:
- `alt` must be within ±150 m of the DEM sample, every reference must exist, and each day must be reachable
  from the day before along `segments.json`. `npm run check:data` checks this, and `npm run build` runs it first.
- Values more than 50 m from the DEM, values that no source gives, and `review` notes are printed for review.
- Planner codes (`code`) appear in shared `#plan=` links. Never change an existing code.
- The DEM is sampled with `scripts/dem_sample.py` (the tile itself is not in the repo).

Coordinates and `osmEle`: © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright).
DEM: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
provided under COPERNICUS by the European Union and ESA; all rights reserved.
