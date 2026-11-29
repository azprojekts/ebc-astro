// Integrity checks for src/data/khumbu (stops, evidence, segments, routes, sources).
// Runs before `astro build`; any error stops the build. Review notes are printed, not fatal.
// A stop with "accepted" in evidence.json keeps a DEM difference over 50 m on purpose (still within ±150 m).
//   node scripts/check-khumbu.mjs
import { readFileSync } from 'node:fs';

const dir = new URL('../src/data/khumbu/', import.meta.url);
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const core = load('stops.json');
const evidence = load('evidence.json');
const segments = load('segments.json');
const routes = load('routes.json');
const sources = load('sources.json');

const DEM_MAX = 150; // canonical altitude must be within this of the DEM sample
const DEM_NOTE = 50; // larger differences are listed for review
const MAX_HOPS = 6; // a day's walk may cross at most this many segments (Pheriche to Namche is 5)
const KINDS = ['village', 'viewpoint', 'summit', 'pass', 'camp'];
const SEG_KINDS = ['trail', 'glacier', 'pass', 'hike'];

const errors = [];
const notes = [];
const err = (m) => errors.push(m);

function unique(list, key, what) {
  const seen = new Set();
  for (const x of list) {
    if (x[key] === undefined) continue;
    if (seen.has(x[key])) err(`${what}: duplicate ${key} "${x[key]}"`);
    seen.add(x[key]);
  }
}
unique(core, 'id', 'stops');
unique(core, 'code', 'stops');
unique(evidence, 'id', 'evidence');
const EV = new Map(evidence.map((e) => [e.id, e]));
for (const e of evidence) if (!core.some((s) => s.id === e.id)) err(`evidence ${e.id}: no such stop`);
const stops = core.map((s) => { if (!EV.has(s.id)) err(`stop ${s.id}: no evidence entry`); return { ...EV.get(s.id), ...s }; });
unique(segments, 'id', 'segments');
unique(routes, 'id', 'routes');
unique(sources, 'id', 'sources');

const STOP = new Map(stops.map((s) => [s.id, s]));
const SRC = new Set(sources.map((s) => s.id));
const srcOk = (list, where) => { for (const s of list ?? []) if (!SRC.has(s)) err(`${where}: unknown source "${s}"`); };
const range = (r, where) => {
  if (r === undefined) return;
  if (!Array.isArray(r) || r.length !== 2 || !(r[0] > 0) || r[1] < r[0]) err(`${where}: range must be [min, max] with 0 < min <= max`);
};

// ---------- stops ----------
for (const s of stops) {
  const w = `stop ${s.id}`;
  if (!s.name || !s.code) err(`${w}: name and code are required`);
  if (!KINDS.includes(s.kind)) err(`${w}: kind "${s.kind}"`);
  if (!Number.isInteger(s.alt)) err(`${w}: alt must be whole metres`);
  if (!(s.lat > 27.6 && s.lat < 28.1 && s.lon > 86.5 && s.lon < 87.0)) err(`${w}: coordinates outside the Khumbu`);
  if (!Array.isArray(s.published) || !s.published.length) err(`${w}: no published altitudes`);
  for (const p of s.published ?? []) srcOk(p.src, w);
  if (typeof s.dem !== 'number') err(`${w}: no DEM sample`);
  else {
    const d = s.alt - s.dem;
    if (Math.abs(d) > DEM_MAX) err(`${w}: ${s.alt} m is ${d > 0 ? '+' : ''}${d} m from the DEM (${s.dem} m), limit ±${DEM_MAX} m`);
    else if (Math.abs(d) > DEM_NOTE && !s.accepted) notes.push(`${s.name}: ${s.alt} m, DEM ${s.dem} m (${d > 0 ? '+' : ''}${d} m)`);
  }
  if (!(s.published ?? []).some((p) => p.alt === s.alt)) notes.push(`${s.name}: ${s.alt} m is not among the published values (${(s.published ?? []).map((p) => p.alt).join(', ')})`);
  if (s.review) notes.push(`${s.name}: ${s.review}`);
}

// ---------- segments ----------
const adj = new Map(stops.map((s) => [s.id, new Set()]));
const hikes = new Set();
for (const g of segments) {
  const w = `segment ${g.id}`;
  if (!STOP.has(g.from) || !STOP.has(g.to)) { err(`${w}: unknown stop`); continue; }
  if (!SEG_KINDS.includes(g.kind)) err(`${w}: kind "${g.kind}"`);
  range(g.km, w); range(g.hours, w); srcOk(g.src, w);
  if (g.kind === 'hike') hikes.add(`${g.from}>${g.to}`);
  else { adj.get(g.from).add(g.to); adj.get(g.to).add(g.from); }
}
/** Fewest segments between two stops (0 for a rest day), or Infinity. */
function hops(a, b) {
  if (a === b) return 0;
  const dist = new Map([[a, 0]]);
  const q = [a];
  while (q.length) {
    const x = q.shift();
    for (const y of adj.get(x)) {
      if (dist.has(y)) continue;
      dist.set(y, dist.get(x) + 1);
      if (y === b) return dist.get(y);
      q.push(y);
    }
  }
  return Infinity;
}
for (const s of stops) {
  const linked = adj.get(s.id).size || segments.some((g) => g.kind === 'hike' && g.to === s.id);
  if (!linked) err(`stop ${s.id}: not on any segment`);
}

// ---------- routes ----------
for (const r of routes) {
  const w = `route ${r.id}`;
  if (!Array.isArray(r.days) || r.days.length < 2) { err(`${w}: needs days`); continue; }
  const start = r.start ?? r.days[0].stop;
  if (r.start && !STOP.has(r.start)) err(`${w}: unknown start "${r.start}"`);
  if (start !== r.days[r.days.length - 1].stop) err(`${w}: does not end where it starts`);
  r.days.forEach((d, i) => {
    const wd = `${w} day ${i}`;
    if (!STOP.has(d.stop)) { err(`${wd}: unknown stop "${d.stop}"`); return; }
    range(d.km, wd); range(d.hours, wd); srcOk(d.src, wd);
    for (const v of d.via ?? []) if (!STOP.has(v)) err(`${wd}: unknown via "${v}"`);
    const prev = i ? r.days[i - 1].stop : r.start && r.start !== d.stop ? r.start : null;
    if (prev && STOP.has(prev)) {
      const legs = [prev, ...(d.via ?? []).filter((v) => STOP.has(v)), d.stop];
      let n = 0;
      for (let k = 1; k < legs.length; k++) n += hops(legs[k - 1], legs[k]);
      if (n > MAX_HOPS) err(`${wd}: ${legs.join(' to ')} is ${n === Infinity ? 'not connected' : `${n} segments`}, more than a day (${MAX_HOPS})`);
    }
    const from = [prev, ...(d.via ?? []), d.stop].filter(Boolean);
    for (const h of d.hikes ?? []) {
      if (!STOP.has(h)) { err(`${wd}: unknown hike "${h}"`); continue; }
      if (!from.some((f) => hikes.has(`${f}>${h}`))) err(`${wd}: ${h} is not a day hike from ${[...new Set(from)].join(', ')}`);
    }
  });
}

if (notes.length) {
  console.log(`khumbu data: ${notes.length} altitude note(s) for review`);
  for (const n of notes) console.log(`  - ${n}`);
}
if (errors.length) {
  console.error(`khumbu data: ${errors.length} error(s)`);
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}
console.log(`khumbu data: OK (${stops.length} stops, ${segments.length} segments, ${routes.length} routes, ${sources.length} sources)`);
