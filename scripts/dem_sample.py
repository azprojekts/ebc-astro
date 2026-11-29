"""Sample the Copernicus GLO-30 DEM at every stop in src/data/khumbu/stops.json.
Results go to the "dem" field in src/data/khumbu/evidence.json.

The DEM tiles are not in the repo (43 MB each). Tile N27E086 covers Lukla to Kala Patthar; N28E086 is needed for
stops north of 28°N (the fifth Gokyo lake):
  https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N27_00_E086_00_DEM/Copernicus_DSM_COG_10_N27_00_E086_00_DEM.tif
  https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N28_00_E086_00_DEM/Copernicus_DSM_COG_10_N28_00_E086_00_DEM.tif

  pip install rasterio
  python3 scripts/dem_sample.py N27E086.tif N28E086.tif            # print the table
  python3 scripts/dem_sample.py N27E086.tif N28E086.tif --write    # also update "dem" in evidence.json

Method: villages, passes, camps and viewpoints use the DEM cell at the OSM point; summits use the
highest cell within 250 m of the OSM point (30 m cells flatten summits). Heights are EGM2008 (sea level).
Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
provided under COPERNICUS by the European Union and ESA; all rights reserved.
"""
import json, math, re, sys
from pathlib import Path

import rasterio
from rasterio.merge import merge

DATA = Path(__file__).resolve().parent.parent / 'src/data/khumbu'
STOPS = DATA / 'stops.json'
EVIDENCE = DATA / 'evidence.json'


def grid_bounds(ds, b):
    """Bounds snapped outwards to the tiles' pixel grid, so merging copies pixels instead of shifting them."""
    t, rx, ry = ds.transform, ds.res[0], ds.res[1]
    snap = lambda v, o, r, f: o + f((v - o) / r) * r
    return (snap(b[0], t.c, rx, math.floor), snap(b[1], t.f, ry, math.floor), snap(b[2], t.c, rx, math.ceil), snap(b[3], t.f, ry, math.ceil))


def sample(dem, arr, lat, lon, radius_m=0):
    c, r = ~dem.transform * (lon, lat)
    r, c = int(r), int(c)
    if not radius_m:
        return float(arr[r, c])
    ny = math.ceil(radius_m / (dem.res[1] * 111320))
    nx = math.ceil(radius_m / (dem.res[0] * 111320 * math.cos(math.radians(lat))))
    return float(arr[max(r - ny, 0):r + ny + 1, max(c - nx, 0):c + nx + 1].max())


def main():
    tiles, write = [a for a in sys.argv[1:] if not a.startswith('--')], '--write' in sys.argv[1:]
    stops = json.loads(STOPS.read_text())
    srcs = [rasterio.open(t) for t in tiles]
    merged, transform = merge(srcs, bounds=grid_bounds(srcs[0], (86.5, 27.5, 87.1, 28.2)), nodata=-32767)
    dem = type('Dem', (), {'transform': transform, 'res': srcs[0].res})
    arr = merged[0]
    if True:
        for s in stops:
            v = round(sample(dem, arr, s['lat'], s['lon'], 250 if s['kind'] == 'summit' else 0))
            d = s['alt'] - v
            flag = '  <-- over 150 m' if abs(d) > 150 else '  review' if abs(d) > 50 else ''
            print(f"{s['name']:20} alt {s['alt']:5}  DEM {v:5}  {d:+5}{flag}")
            s['dem'] = v
    if write:
        text = EVIDENCE.read_text()
        for s in stops:  # keep the hand formatting: replace the dem value on each stop's line only
            text = re.sub(r'("id": "%s".*?"dem": )-?\d+' % re.escape(s['id']), lambda m: m.group(1) + str(s['dem']), text, count=1, flags=re.S)
        EVIDENCE.write_text(text)
        print(f'updated {EVIDENCE}')


if __name__ == '__main__':
    main()
