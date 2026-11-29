"""Render the base of the Khumbu route map: relief shading, glaciers, lakes and rivers, as one WebP.

  python3 scripts/build_map.py khumbu.json N27E086.tif N28E086.tif

Inputs as for scripts/build_tracks.py (OSM extract from scripts/khumbu.overpassql, Copernicus GLO-30 tiles N27E086 and N28E086;
the map reaches 28.025°N, past the 28° tile edge, so both are needed).
Outputs:
  src/assets/khumbu-map.webp       base image, 1600 px wide; routes, stops and labels are drawn over it as SVG
  src/data/khumbu/map.json         extent, image size and the peaks to label (names only)

Projection: plate carrée with longitude scaled by cos(27.85°), so one pixel is the same distance east-west and
north-south across the map (about 20 m at full size).

Data: © OpenStreetMap contributors, ODbL. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
© Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
"""
import json, math, sys
from pathlib import Path

import numpy as np
import rasterio
from rasterio.merge import merge
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
W = 1600
WEST, EAST, SOUTH, NORTH = 86.625, 86.945, 27.670, 28.025
LAT0 = 27.85
KX = math.cos(math.radians(LAT0))
H = round(W * (NORTH - SOUTH) / ((EAST - WEST) * KX))
SS = 2  # supersampling for polygons

PEAKS = ['Mount Everest', 'Lhotse', 'Nuptse I', 'Pumori', 'Ama Dablam', 'Kangtega', 'Thamserku', 'Cholatse', 'Taboche',
         'Island Peak', 'Lobuche East', 'Changtse Peak', 'Kongde Ri']
LABEL = {'Mount Everest': 'Everest', 'Nuptse I': 'Nuptse', 'Changtse Peak': 'Changtse', 'Island Peak': 'Island Peak'}

PAPER = np.array([245, 247, 246], float)
TINTS = [(2400, (226, 234, 226)), (3500, (233, 238, 230)), (4500, (240, 242, 238)), (5500, (247, 248, 247)), (7000, (255, 255, 255))]
GLACIER = (232, 242, 245, 120)
GLACIER_EDGE = (190, 214, 222, 200)
WATER = (128, 186, 202, 255)


def px(lon, lat, s=1):
    return ((lon - WEST) / (EAST - WEST) * W * s, (NORTH - lat) / (NORTH - SOUTH) * H * s)



def grid_bounds(ds, b):
    """Bounds snapped outwards to the tiles' pixel grid, so merging copies pixels instead of shifting them."""
    t, rx, ry = ds.transform, ds.res[0], ds.res[1]
    snap = lambda v, o, r, f: o + f((v - o) / r) * r
    return (snap(b[0], t.c, rx, math.floor), snap(b[1], t.f, ry, math.floor), snap(b[2], t.c, rx, math.ceil), snap(b[3], t.f, ry, math.ceil))


def relief(dem_paths):
    srcs = [rasterio.open(p) for p in dem_paths]
    arr, t = merge(srcs, bounds=grid_bounds(srcs[0], (WEST - 0.01, SOUTH - 0.01, EAST + 0.01, NORTH + 0.01)), nodata=-32767)
    z = arr[0].astype(float)
    if (z[1:-1, 1:-1] < -1000).any():  # merge can leave the outer row empty through rounding; the map never reaches it
        sys.exit('DEM does not cover the map extent; pass every tile it needs')
    dy = 30.92
    dx = 30.92 * KX
    gy, gx = np.gradient(z, dy, dx)
    slope = np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    az, alt = math.radians(315), math.radians(42)
    shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
    shade = np.clip(shade, 0, 1)
    # hypsometric tint, then multiply by the shading (soft: 0.6 to 1.0)
    tint = np.zeros(z.shape + (3,))
    xs = [a for a, _ in TINTS]
    for c in range(3):
        tint[..., c] = np.interp(z, xs, [col[c] for _, col in TINTS])
    rgb = tint * (0.74 + 0.26 * shade[..., None])
    img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    # crop/resample the DEM window to the map extent
    inv = ~t
    c0, r0 = inv * (WEST, NORTH)
    c1, r1 = inv * (EAST, SOUTH)
    img = img.transform((W, H), Image.EXTENT, (c0, r0, c1, r1), resample=Image.BICUBIC)
    return img


def rings(elements, natural):
    """Closed rings (lon, lat) for ways and multipolygon relations with this natural=* tag; outer rings only."""
    out = []
    for e in elements:
        if e.get('tags', {}).get('natural') != natural:
            continue
        if e['type'] == 'way' and 'geometry' in e:
            g = [(p['lon'], p['lat']) for p in e['geometry']]
            if len(g) > 3 and g[0] == g[-1]:
                out.append(g)
        elif e['type'] == 'relation':
            parts = [[(p['lon'], p['lat']) for p in m['geometry']] for m in e.get('members', []) if m.get('role') == 'outer' and m.get('geometry')]
            while parts:
                ring = parts.pop(0)
                grown = True
                while ring[0] != ring[-1] and grown:
                    grown = False
                    for i, p in enumerate(parts):
                        if p[0] == ring[-1]:
                            ring += p[1:]
                        elif p[-1] == ring[-1]:
                            ring += p[::-1][1:]
                        else:
                            continue
                        parts.pop(i)
                        grown = True
                        break
                if ring[0] == ring[-1] and len(ring) > 3:
                    out.append(ring)
    return out


def main():
    osm = json.loads(Path(sys.argv[1]).read_text())
    els = osm['elements']
    base = relief(sys.argv[2:]).convert('RGBA')

    layer = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for ring in rings(els, 'glacier'):
        pts = [px(lon, lat, SS) for lon, lat in ring]
        d.polygon(pts, fill=GLACIER, outline=GLACIER_EDGE)
    for e in els:
        if e['type'] == 'way' and e.get('tags', {}).get('waterway') == 'river' and 'geometry' in e:
            d.line([px(p['lon'], p['lat'], SS) for p in e['geometry']], fill=WATER, width=3 * SS, joint='curve')
    for ring in rings(els, 'water'):
        d.polygon([px(lon, lat, SS) for lon, lat in ring], fill=WATER)
    layer = layer.resize((W, H), Image.LANCZOS)
    img = Image.alpha_composite(base, layer).convert('RGB')
    out = ROOT / 'src/assets/khumbu-map.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, 'WEBP', quality=82, method=6)

    peaks = []
    for e in els:
        if e['type'] == 'node' and e.get('tags', {}).get('natural') == 'peak':
            name = e['tags'].get('name:en') or e['tags'].get('name')
            if name in PEAKS and WEST < e['lon'] < EAST and SOUTH < e['lat'] < NORTH:
                peaks.append({'name': LABEL.get(name, name), 'lon': round(e['lon'], 5), 'lat': round(e['lat'], 5), 'osm': f"node/{e['id']}"})
    meta = {'west': WEST, 'east': EAST, 'south': SOUTH, 'north': NORTH, 'width': W, 'height': H,
            'osm': osm.get('osm3s', {}).get('timestamp_osm_base', ''), 'peaks': sorted(peaks, key=lambda p: p['name'])}
    (ROOT / 'src/data/khumbu/map.json').write_text(json.dumps(meta, indent=1) + '\n')
    print(f'{out} {W}x{H} {out.stat().st_size // 1024} KB; peaks: {[p["name"] for p in peaks]}')


if __name__ == '__main__':
    main()
