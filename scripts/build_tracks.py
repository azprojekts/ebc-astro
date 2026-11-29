"""Build the walked line, length and climb of every segment in src/data/khumbu/segments.json.

Inputs (not in the repo):
  1. An OpenStreetMap extract of the Khumbu as Overpass JSON with geometry (query: scripts/khumbu.overpassql).
  2. The Copernicus GLO-30 DEM tiles N27E086 and N28E086 (see scripts/dem_sample.py); the trail extract reaches
     past 28°N, the edge between the two.

  python3 scripts/build_tracks.py khumbu.json N27E086.tif N28E086.tif

Output: src/data/khumbu/tracks.json
  segments[id] = { km, up, down, approx, line: [[lon, lat, ele], ...] }   (from the segment's "from" to its "to")

Method: each stop is snapped to the nearest OSM trail node within 600 m; the segment is the shortest path along OSM
highway=path/footway/track ways between the two: Dijkstra on walking effort by Naismith's rule (1 m of climb counts
as 8.3 m of distance), so a shorter line over a higher ridge does not win over the usual trail. The line is resampled every 20 m, heights are
read from the DEM (bilinear), smoothed over 9 samples (~180 m) and summed with a 10 m hysteresis, which keeps DEM
noise out of the totals. Checked against: Gokyo Ri GPS loop +570 m (here +583 m one way); Monjo to Namche about
+700 / -100 m (here +651 / -97 m); Lukla to Phakding mostly downhill (here +139 / -352 m). The stored line is simplified to about 8 m.

Data: © OpenStreetMap contributors, ODbL. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
© Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
"""
import heapq, json, math, sys
from pathlib import Path

import numpy as np
import rasterio

DATA = Path(__file__).resolve().parent.parent / 'src/data/khumbu'
TRAILS = {'path', 'footway', 'track', 'steps', 'bridleway', 'unclassified', 'service'}
SNAP_M = 600
STEP_M = 20
SMOOTH = 9
HYST = 10
SIMPLIFY_M = 4
CLIMB_W = 8.3  # Naismith: 5 km/h on the flat, +1 h per 600 m of climb

LAT0 = 27.85
MX = 111320 * math.cos(math.radians(LAT0))
MY = 110574


def dist(a, b):
    return math.hypot((a[0] - b[0]) * MX, (a[1] - b[1]) * MY)


def load_graph(osm):
    pos, adj = {}, {}
    for e in osm['elements']:
        if e['type'] != 'way' or e.get('tags', {}).get('highway') not in TRAILS or 'geometry' not in e:
            continue
        ids, geom = e['nodes'], e['geometry']
        for n, g in zip(ids, geom):
            pos[n] = (g['lon'], g['lat'])
        for a, b in zip(ids, ids[1:]):
            d = dist(pos[a], pos[b])
            adj.setdefault(a, []).append((b, d, e['id']))
            adj.setdefault(b, []).append((a, d, e['id']))
    return pos, adj


def snap(pos, adj, lon, lat):
    best = min(adj, key=lambda n: dist(pos[n], (lon, lat)))
    d = dist(pos[best], (lon, lat))
    if d > SNAP_M:
        raise SystemExit(f'no trail within {SNAP_M} m of {lat},{lon} (nearest {d:.0f} m)')
    return best, d


def shortest(adj, ele, a, b):
    seen, q, prev = {a: 0.0}, [(0.0, a)], {}
    while q:
        d, x = heapq.heappop(q)
        if x == b:
            break
        if d > seen.get(x, math.inf):
            continue
        for y, w, _ in adj.get(x, []):
            nd = d + w + CLIMB_W * max(0.0, ele[y] - ele[x])
            if nd < seen.get(y, math.inf):
                seen[y], prev[y] = nd, x
                heapq.heappush(q, (nd, y))
    if b not in prev and a != b:
        raise SystemExit(f'no path between nodes {a} and {b}')
    path = [b]
    while path[-1] != a:
        path.append(prev[path[-1]])
    return path[::-1]


def resample(pts):
    out, carry = [pts[0]], 0.0
    for a, b in zip(pts, pts[1:]):
        seg = dist(a, b)
        t = STEP_M - carry
        while t <= seg:
            f = t / seg
            out.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
            t += STEP_M
        carry = seg - (t - STEP_M)
    if out[-1] != pts[-1]:
        out.append(pts[-1])
    return out



def grid_bounds(ds, b):
    """Bounds snapped outwards to the tiles' pixel grid, so merging copies pixels instead of shifting them."""
    t, rx, ry = ds.transform, ds.res[0], ds.res[1]
    snap = lambda v, o, r, f: o + f((v - o) / r) * r
    return (snap(b[0], t.c, rx, math.floor), snap(b[1], t.f, ry, math.floor), snap(b[2], t.c, rx, math.ceil), snap(b[3], t.f, ry, math.ceil))

class Dem:
    """Bilinear heights from one or more GLO-30 tiles, merged over the Khumbu (86.5-87.1°E, 27.5-28.2°N)."""
    def __init__(self, paths):
        from rasterio.merge import merge
        srcs = [rasterio.open(p) for p in paths]
        arr, t = merge(srcs, bounds=grid_bounds(srcs[0], (86.5, 27.5, 87.1, 28.2)), nodata=-32767)
        self.a = arr[0].astype(float)
        self.a[self.a < -1000] = np.nan
        self.inv = ~t

    def __call__(self, lon, lat):
        c, r = self.inv * (lon, lat)
        c, r = c - 0.5, r - 0.5
        c0, r0 = int(math.floor(c)), int(math.floor(r))
        if not (0 <= c0 < self.a.shape[1] - 1 and 0 <= r0 < self.a.shape[0] - 1):
            raise ValueError(f'{lon},{lat} is outside the DEM')
        fc, fr = c - c0, r - r0
        a = self.a
        return float(a[r0, c0] * (1 - fc) * (1 - fr) + a[r0, c0 + 1] * fc * (1 - fr) + a[r0 + 1, c0] * (1 - fc) * fr + a[r0 + 1, c0 + 1] * fc * fr)


def smooth(eles):
    e = np.array(eles, float)
    if len(e) >= SMOOTH:
        k = np.ones(SMOOTH) / SMOOTH
        pad = np.pad(e, (SMOOTH // 2, SMOOTH // 2), mode='edge')
        e = np.convolve(pad, k, mode='valid')
    return e


def climb(e):
    up = down = 0.0
    ref = e[0]
    for v in e[1:]:
        if v - ref >= HYST:
            up += v - ref
            ref = v
        elif ref - v >= HYST:
            down += ref - v
            ref = v
    return float(up), float(down)


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    ax, ay, bx, by = a[0] * MX, a[1] * MY, b[0] * MX, b[1] * MY
    L = math.hypot(bx - ax, by - ay) or 1e-9
    i, dmax = 0, -1.0
    for k in range(1, len(pts) - 1):
        px, py = pts[k][0] * MX, pts[k][1] * MY
        d = abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / L
        if d > dmax:
            i, dmax = k, d
    if dmax <= tol:
        return [a, b]
    return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)


def main():
    osm = json.loads(Path(sys.argv[1]).read_text())
    dem = Dem(sys.argv[2:])
    stops = {s['id']: s for s in json.loads((DATA / 'stops.json').read_text())}
    segments = json.loads((DATA / 'segments.json').read_text())
    pos, adj = load_graph(osm)
    ele = {n: dem(*pos[n]) for n in adj}
    node, gap = {}, {}
    for s in stops.values():
        node[s['id']], gap[s['id']] = snap(pos, adj, s['lon'], s['lat'])
    out = {}
    for g in segments:
        path = shortest(adj, ele, node[g['from']], node[g['to']])
        pts = [pos[n] for n in path]
        dense = resample(pts) if len(pts) > 1 else pts
        eles = smooth([dem(lon, lat) for lon, lat in dense])
        cum = np.concatenate([[0.0], np.cumsum([dist(a, b) for a, b in zip(pts, pts[1:])])])
        km = cum[-1] / 1000
        at = np.minimum(np.arange(len(dense)) * STEP_M, cum[-1])
        # Anchor the profile to the site's altitudes (stops.json). The DEM differs at a few stops: Everest Base
        # Camp lies on moving glacier ice (DEM about 105 m lower), Pheriche keeps its published 4,371 m (decision
        # D-R3, DEM 4,254 m). A straight correction from one end to the other makes every line start and end at
        # the altitudes shown everywhere else, so the climb is never less than the difference between them.
        d0 = stops[g['from']]['alt'] - eles[0]
        d1 = stops[g['to']]['alt'] - eles[-1]
        eles = eles + d0 + (d1 - d0) * (at / (at[-1] or 1))
        up, down = climb(eles)
        # The line keeps the OSM nodes (resampling would cut the corners of zigzags: about 3 % shorter), with
        # heights read off the smoothed profile at each node's distance along the way, so a GPS app that sums
        # the climb from the GPX gets close to the figure here.
        node_e = np.interp(cum, at, eles)
        line = simplify([(lon, lat, e) for (lon, lat), e in zip(pts, node_e)], SIMPLIFY_M)
        out[g['id']] = {
            'km': round(km, 2), 'up': round(up), 'down': round(down), 'approx': bool(g.get('approx')),
            'anchor': [round(d0), round(d1)],
            'line': [[round(lon, 5), round(lat, 5), round(e)] for lon, lat, e in line],
        }
        print(f"{g['id']:38} {km:6.2f} km  +{up:5.0f} -{down:5.0f}  pts {len(line):4}  anchor {d0:+4.0f} {d1:+4.0f}")
    far = {k: round(v) for k, v in gap.items() if v > 150}
    if far:
        print('stops snapped more than 150 m from their OSM point:', far)
    doc = {
        'generated': osm.get('osm3s', {}).get('timestamp_osm_base', ''),
        'method': f'OSM trail graph, least effort by Naismith ({CLIMB_W} m per m of climb); DEM GLO-30 every {STEP_M} m, smoothed over {SMOOTH} samples, anchored to the stop altitudes at both ends, {HYST} m hysteresis; OSM nodes kept, line simplified to {SIMPLIFY_M} m',
        'attribution': ['© OpenStreetMap contributors, ODbL', 'Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018'],
        'segments': out,
    }
    (DATA / 'tracks.json').write_text(json.dumps(doc, separators=(',', ':')) + '\n')
    print('wrote', DATA / 'tracks.json')


if __name__ == '__main__':
    main()
