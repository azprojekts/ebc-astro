// Measured trail lines for the route map and the GPX downloads (build time only: tracks.json is ~40 KB, so never
// import this module from a <script> that runs in the browser).
// Data: src/data/khumbu/tracks.json, made by scripts/build_tracks.py from OpenStreetMap trails (ODbL) and
// Copernicus GLO-30 heights; src/data/khumbu/map.json and src/assets/khumbu-map.webp by scripts/build_map.py.
import tracks from '../data/khumbu/tracks.json';
import segments from '../data/khumbu/segments.json';
import routes from '../data/khumbu/routes.json';
import map from '../data/khumbu/map.json';
import pages from '../data/khumbu/pages.json';
import walksData from '../data/khumbu/day-walks.json';
import { pathBetween, passesBetween } from './khumbu-graph';
import { stop } from './khumbu';

export type Pt = [number, number, number];
export type Route = (typeof routes)[number];
interface Track { km: number; up: number; down: number; approx?: boolean; line: Pt[] }
/** One stretch walked on a day: a segment in either direction; hikes are walked out and back. */
export interface Leg { seg: string; rev: boolean; hike: boolean; approx: boolean }

const TRACKS = tracks.segments as unknown as Record<string, Track>;
const ENDS = new Map<string, { seg: string; rev: boolean }>();
const SEG_BY_ID = new Map(segments.map((g) => [g.id, g]));
const HIKES = new Map<string, string>();
for (const g of segments) {
  if (!TRACKS[g.id]) throw new Error(`tracks.json has no line for segment "${g.id}"; rerun scripts/build_tracks.py`);
  if (g.kind === 'hike') HIKES.set(`${g.from}|${g.to}`, g.id);
  else {
    ENDS.set(`${g.from}|${g.to}`, { seg: g.id, rev: false });
    ENDS.set(`${g.to}|${g.from}`, { seg: g.id, rev: true });
  }
}

export const ATTRIBUTION = {
  osm: '© OpenStreetMap contributors, ODbL',
  // Wording required by the Copernicus DEM licence.
  dem: '© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved',
  osmDate: (tracks.generated as string | undefined) ?? '',
};

export function routeById(id: string): Route {
  const r = routes.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown route "${id}"`);
  return r;
}

/** Routes with a GPX download; the file is named after the route's page slug in pages.json. */
export const GPX_ROUTES = ['classic', 'gokyo', 'gokyo-cho-la-ebc'];
export function gpxSlug(id: string): string {
  const page = pages.find((p) => (p as { route?: string }).route === id);
  if (!page) throw new Error(`pages.json has no page for route "${id}"`);
  return page.slug;
}
export const gpxHref = (id: string) => `/gpx/${gpxSlug(id)}.gpx`;

export const prevStop = (r: Route, i: number) => (i === 0 ? (r as { start?: string }).start : r.days[i - 1].stop);

/** The legs walked on day i, in order: from last night's stop through any via stops, with each hike walked out
 *  and back where it starts (before leaving, on the way, or after arrival). Rest days without a hike: []. */
export function dayLegs(r: Route, i: number): Leg[] {
  return legsFor(prevStop(r, i), r.days[i]);
}

/** The same for any day: last night's stop, tonight's stop, via stops and hikes (used for the classic route's
 *  day 8-9 variants, which are not in routes.json). */
export function legsFor(prev: string | undefined, d: { stop: string; via?: string[]; hikes?: string[] }): Leg[] {
  if (!prev) return [];
  const pts = [prev, ...(d.via ?? []), d.stop];
  const at = new Map<number, string[]>();
  for (const h of d.hikes ?? []) {
    const k = [pts.length - 1, ...pts.keys()].find((n) => HIKES.has(`${pts[n]}|${h}`));
    if (k === undefined) throw new Error(`${prev} to ${d.stop}: no hike segment to ${h}`);
    at.set(k, [...(at.get(k) ?? []), HIKES.get(`${pts[k]}|${h}`)!]);
  }
  const legs: Leg[] = [];
  const hikes = (k: number) => {
    for (const seg of at.get(k) ?? []) {
      const approx = !!TRACKS[seg].approx;
      legs.push({ seg, rev: false, hike: true, approx }, { seg, rev: true, hike: true, approx });
    }
  };
  for (let k = 0; k < pts.length; k++) {
    if (k > 0) {
      const path = pathBetween(pts[k - 1], pts[k]);
      for (let j = 1; j < path.length; j++) {
        const e = ENDS.get(`${path[j - 1]}|${path[j]}`)!;
        legs.push({ ...e, hike: false, approx: !!TRACKS[e.seg].approx });
      }
    }
    hikes(k);
  }
  return legs;
}

export function legLine(l: Leg): Pt[] {
  const line = TRACKS[l.seg].line;
  return l.rev ? [...line].reverse() : line;
}

/** Day i as one line, legs joined end to end. */
export function dayLine(r: Route, i: number): Pt[] {
  const out: Pt[] = [];
  for (const l of dayLegs(r, i)) {
    const line = legLine(l);
    out.push(...(out.length ? line.slice(1) : line));
  }
  return out;
}

export interface Measure { km: number; up: number; down: number }
const add = (a: Measure, b: Measure): Measure => ({ km: a.km + b.km, up: a.up + b.up, down: a.down + b.down });
const ZERO: Measure = { km: 0, up: 0, down: 0 };

export function dayMeasure(r: Route, i: number): Measure {
  return measureLegs(dayLegs(r, i));
}

export function measureLegs(legs: Leg[]): Measure {
  return legs.reduce((m, l) => {
    const t = TRACKS[l.seg];
    return add(m, { km: t.km, up: l.rev ? t.down : t.up, down: l.rev ? t.up : t.down });
  }, ZERO);
}

export function routeMeasure(r: Route): Measure {
  return r.days.reduce((m, _, i) => add(m, dayMeasure(r, i)), ZERO);
}

/** Every segment a route uses, once, with whether it is only an out-and-back hike. */
export function routeSegments(r: Route): { seg: string; hike: boolean; approx: boolean }[] {
  const seen = new Map<string, { seg: string; hike: boolean; approx: boolean }>();
  r.days.forEach((_, i) => { for (const l of dayLegs(r, i)) if (!seen.has(l.seg)) seen.set(l.seg, { seg: l.seg, hike: l.hike, approx: l.approx }); });
  return [...seen.values()];
}

/** Stops slept at, in order of first night, and the high points the route reaches: hike tops, and passes higher
 *  than both ends of the day's walk (the planner's rule: Cho La counts, Mong La between Namche and Dole does not). */
export function routeStops(r: Route): { nights: string[]; tops: string[] } {
  const nights = [...new Set(r.days.map((d) => d.stop))];
  const tops = new Set<string>();
  r.days.forEach((d, i) => {
    const prev = prevStop(r, i);
    const pts = prev ? [prev, ...((d as { via?: string[] }).via ?? []), d.stop] : [d.stop];
    for (let k = 1; k < pts.length; k++) for (const p of passesBetween(pts[k - 1], pts[k])) tops.add(p.id);
    for (const h of (d as { hikes?: string[] }).hikes ?? []) tops.add(h);
  });
  return { nights, tops: [...tops] };
}

// ---------- day walks (day-walks.json): acclimatization hikes and rest-day walks ----------
export interface DayWalk { id: string; at: string; name: string; walk: string[]; back?: boolean; hours?: number[]; src?: string[] }
export const WALKS = walksData as DayWalk[];
const HIKE_BY_ENDS = new Map(segments.filter((g) => g.kind === 'hike').map((g) => [`${g.from}|${g.to}`, g]));

/** Legs of a day walk: each step is a hike segment (either way) or the trail between two stops; walks with
 *  "back" return the same way. */
export function walkLegs(x: DayWalk): Leg[] {
  const out: Leg[] = [];
  for (let k = 1; k < x.walk.length; k++) {
    const [a, b] = [x.walk[k - 1], x.walk[k]];
    const fwd = HIKE_BY_ENDS.get(`${a}|${b}`);
    const rev = HIKE_BY_ENDS.get(`${b}|${a}`);
    if (fwd || rev) out.push({ seg: (fwd ?? rev)!.id, rev: !fwd, hike: true, approx: false });
    else {
      const path = pathBetween(a, b);
      for (let j = 1; j < path.length; j++) out.push({ ...ENDS.get(`${path[j - 1]}|${path[j]}`)!, hike: false, approx: false });
    }
  }
  if (x.back) out.push(...[...out].reverse().map((l) => ({ ...l, rev: !l.rev })));
  return out;
}
export const walkMeasure = (x: DayWalk) => measureLegs(walkLegs(x));
/** Walking time: the walk's own, or the hike segment's for a single out-and-back hike. */
export function walkHours(x: DayWalk): { hours?: number[]; src?: string[] } {
  if (x.hours) return { hours: x.hours, src: x.src };
  const g = x.back && x.walk.length === 2 ? HIKE_BY_ENDS.get(`${x.walk[0]}|${x.walk[1]}`) : undefined;
  return { hours: (g as { hours?: number[] } | undefined)?.hours, src: (g as { src?: string[] } | undefined)?.src };
}
export const walksAt = (stopId: string) => WALKS.filter((x) => x.at === stopId);

/** Points along a set of legs with distance from the start (km) and height, plus where each stop is passed. */
export function profileOf(legs: Leg[]): { pts: [number, number][]; marks: { id: string; km: number }[] } {
  const pts: [number, number][] = [];
  const marks: { id: string; km: number }[] = [];
  let km = 0;
  const R = 6371;
  legs.forEach((l, k) => {
    const g = SEG_BY_ID.get(l.seg)!;
    const [from, to] = l.rev ? [g.to, g.from] : [g.from, g.to];
    if (k === 0) marks.push({ id: from, km: 0 });
    const line = legLine(l);
    const step = line.map((p, j) => {
      if (!j) return 0;
      const q = line[j - 1];
      const x = (((p[0] - q[0]) * Math.PI) / 180) * Math.cos((((p[1] + q[1]) / 2) * Math.PI) / 180);
      return R * Math.hypot(x, ((p[1] - q[1]) * Math.PI) / 180);
    });
    // scale to the measured length (the stored line is simplified to 4 m, about 1 % shorter)
    const f = TRACKS[l.seg].km / (step.reduce((a, b) => a + b, 0) || 1);
    line.forEach((p, j) => {
      km += step[j] * f;
      if (j === 0 && pts.length) return;
      pts.push([+km.toFixed(3), p[2]]);
    });
    marks.push({ id: to, km: +km.toFixed(3) });
  });
  return { pts, marks };
}

// Map projection: map.json gives the extent of src/assets/khumbu-map.webp (plate carrée, longitude scaled so
// pixels are square); SVG overlays use the image's pixel size as their viewBox.
export const MAP = map as { west: number; east: number; south: number; north: number; width: number; height: number; osm: string; peaks: { name: string; lon: number; lat: number }[] };
export const project = (lon: number, lat: number): [number, number] => [
  +(((lon - MAP.west) / (MAP.east - MAP.west)) * MAP.width).toFixed(1),
  +(((MAP.north - lat) / (MAP.north - MAP.south)) * MAP.height).toFixed(1),
];

/** Douglas-Peucker in map pixels: the GPX keeps every 4 m bend, the map only needs what shows at its size. */
function simplifyPx(p: [number, number][], tol: number): [number, number][] {
  if (p.length < 3) return p;
  const [ax, ay] = p[0];
  const [bx, by] = p[p.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1e-9;
  let at = 0;
  let max = -1;
  for (let k = 1; k < p.length - 1; k++) {
    const d = Math.abs((by - ay) * p[k][0] - (bx - ax) * p[k][1] + bx * ay - by * ax) / len;
    if (d > max) { max = d; at = k; }
  }
  if (max <= tol) return [p[0], p[p.length - 1]];
  return [...simplifyPx(p.slice(0, at + 1), tol).slice(0, -1), ...simplifyPx(p.slice(at), tol)];
}

/** SVG path for a line in map pixels, simplified to `tol` pixels (1 px is about 20 m at full size). */
export const pathD = (line: Pt[], tol = 1.2) => simplifyPx(line.map(([lon, lat]) => project(lon, lat)), tol)
  .map(([x, y], k) => `${k ? 'L' : 'M'}${Math.round(x)} ${Math.round(y)}`).join('');
