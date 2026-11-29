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
| `tracks.json` | The walked line of every segment (OSM nodes with DEM heights, simplified to 4 m), its length and its climb and descent. Made by `scripts/build_tracks.py`; used at build time only (route map, GPX, day distances), never in the browser |
| `day-walks.json` | Walks from a base and back the same day: acclimatization hikes and rest-day walks (`walk` = the stops in order, `back` = return the same way). Hours from the walk or, for a single hike, from its segment. Used by the route pages |
| `map.json` | Extent and size of the map image `src/assets/khumbu-map.webp` and the peaks labelled on it. Made by `scripts/build_map.py` |
| `tag-targets.json` | Route-related tags: the 301 target used when tag pages close (Ahrefs step 10, `interim`) and the route page that replaces it in step 12.10 (`final`, the same `_redirects` line edited, never a second hop) |

Rules:
- `alt` must be within ±150 m of the DEM sample, every reference must exist, and each day must be reachable
  from the day before along `segments.json`. `npm run check:data` checks this, and `npm run build` runs it first.
- Values more than 50 m from the DEM, values that no source gives, and `review` notes are printed for review.
- Planner codes (`code`) appear in shared `#plan=` links. Never change an existing code.
- The DEM is sampled with `scripts/dem_sample.py` (the tile itself is not in the repo).
- Each line in `tracks.json` must start and end within 250 m of its segment's stops, in the segment's direction.
- Lines are anchored to the stops' altitudes at both ends (`anchor` = metres added at each end), so climb and descent always cover the difference between the two stops.

Rebuilding the lines and the map (only when trails, stops or segments change; inputs are not in the repo):
1. OSM extract: run `scripts/khumbu.overpassql` on an Overpass server, save the JSON.
2. DEM: Copernicus GLO-30 tiles N27E086 and N28E086 (`Copernicus_DSM_COG_10_N27_00_E086_00_DEM.tif` and the N28
   one, from the public `copernicus-dem-30m` bucket).
3. `python3 scripts/build_tracks.py khumbu.json N27E086.tif N28E086.tif`, then
   `python3 scripts/build_map.py khumbu.json N27E086.tif N28E086.tif`, then `npm run build` and look at the map.
   Least effort routing (Naismith: 1 m of climb counts as 8.3 m of walking) keeps lines on the valley trails;
   a segment whose line looks wrong usually needs a `via` stop or a fix in OSM, not a change in the script.

Coordinates, `osmEle`, trail lines and the glaciers, lakes and rivers on the map: © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright).
DEM: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
provided under COPERNICUS by the European Union and ESA; all rights reserved.
