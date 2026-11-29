// Integrity checks for src/data/khumbu (stops, evidence, segments, routes, sources).
// Runs before `astro build`; any error stops the build. Review notes are printed, not fatal.
// A stop with "accepted" in evidence.json keeps a DEM difference over 50 m on purpose (still within ±150 m).
//   node scripts/check-khumbu.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/khumbu/', import.meta.url);
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const core = load('stops.json');
const evidence = load('evidence.json');
const segments = load('segments.json');
const routes = load('routes.json');
const sources = load('sources.json');
const pages = load('pages.json');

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

// ---------- day walks (day-walks.json): acclimatization hikes and rest-day walks, with their own data ----------
const walks = load('day-walks.json');
unique(walks, 'id', 'day-walks');
const HIKE_SEG = new Map(segments.filter((g) => g.kind === 'hike').map((g) => [`${g.from}>${g.to}`, g]));
for (const x of walks) {
  const w = `day walk ${x.id}`;
  if (!STOP.has(x.at)) { err(`${w}: unknown stop "${x.at}"`); continue; }
  if (!Array.isArray(x.walk) || x.walk.length < 2 || x.walk[0] !== x.at) { err(`${w}: walk must start at ${x.at}`); continue; }
  if (!x.back && x.walk[x.walk.length - 1] !== x.at) err(`${w}: a loop must end at ${x.at} (or set "back": true)`);
  for (let k = 1; k < x.walk.length; k++) {
    const [a, b] = [x.walk[k - 1], x.walk[k]];
    if (!STOP.has(a) || !STOP.has(b)) { err(`${w}: unknown stop in ${a} to ${b}`); continue; }
    if (!HIKE_SEG.has(`${a}>${b}`) && !HIKE_SEG.has(`${b}>${a}`) && hops(a, b) > MAX_HOPS) err(`${w}: ${a} to ${b} is not a hike segment or a trail`);
  }
  range(x.hours, w); srcOk(x.src, w);
  const single = x.back && x.walk.length === 2 ? HIKE_SEG.get(`${x.walk[0]}>${x.walk[1]}`) : null;
  if (!x.hours && !single?.hours) err(`${w}: no walking time (give "hours", or put them on the hike segment)`);
}

// ---------- pages (src/data/khumbu/pages.json): one URL per search intent ----------
const repo = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, repo), 'utf8');
const postSlugs = new Set(readdirSync(new URL('src/content/posts/', repo)));
const legacy = JSON.parse(read('src/data/legacy.json'));
const catSlugs = new Set(legacy.categories.map((c) => c.slug));
const toolSlugs = new Set(readdirSync(new URL('src/pages/tools/', repo)).map((f) => `tools/${f.replace(/\.astro$/, '')}`));
const redirectSources = new Set(read('public/_redirects').split('\n').filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => l.split(/\s+/)[0].replace(/^\/|\/$/g, '')));
const ROUTE = new Set(routes.map((r) => r.id));
const PAGE = new Map(pages.map((p) => [p.id, p]));
unique(pages, 'id', 'pages');
unique(pages, 'slug', 'pages');
const queryOwner = new Map();
for (const p of pages) {
  const w = `page ${p.id}`;
  const exists = postSlugs.has(p.slug) || catSlugs.has(p.slug) || toolSlugs.has(p.slug);
  if (p.status === 'existing' && !exists) err(`${w}: /${p.slug}/ is marked existing but no post, hub or tool has that slug`);
  // built: the page exists in src/pages but is not live yet (it goes live with the deploy after Ahrefs step 10)
  if (p.status === 'built' && !existsSync(new URL(`src/pages/${p.slug}.astro`, repo))) err(`${w}: marked built but src/pages/${p.slug}.astro is missing`);
  if (p.status === 'planned' && existsSync(new URL(`src/pages/${p.slug}.astro`, repo))) err(`${w}: src/pages/${p.slug}.astro exists; mark the page built`);
  if (p.status === 'planned') {
    if (exists) err(`${w}: /${p.slug}/ is already taken by a post, category or tool`);
    if (redirectSources.has(p.slug)) err(`${w}: /${p.slug}/ is a redirect source in public/_redirects`);
    if (existsSync(new URL(`public/${p.slug}`, repo))) err(`${w}: public/${p.slug} exists`);
  }
  if (p.route && !ROUTE.has(p.route)) err(`${w}: unknown route "${p.route}"`);
  if (p.parent && !PAGE.has(p.parent)) err(`${w}: unknown parent "${p.parent}"`);
  for (const q of p.queries ?? []) {
    const k = q.trim().toLowerCase();
    if (queryOwner.has(k)) err(`${w}: query "${q}" already belongs to page ${queryOwner.get(k)}`);
    queryOwner.set(k, p.id);
  }
}
// posts may list the routes they belong to (frontmatter "routes"); only routes with a page count
const pageRoutes = new Set(pages.filter((p) => p.route).map((p) => p.route));
for (const slug of postSlugs) {
  const fm = read(`src/content/posts/${slug}/index.md`).split('---')[1] ?? '';
  const m = fm.match(/^routes:\n((?:- .*\n)+)/m);
  for (const id of m ? m[1].split('\n').filter(Boolean).map((l) => l.slice(2).trim()) : []) {
    if (!pageRoutes.has(id)) err(`post ${slug}: routes lists "${id}", which has no page in pages.json`);
  }
}

// ---------- tag redirect plan (tag-targets.json): Ahrefs step 10 interim target, step 12.10 final target ----------
const tagTargets = load('tag-targets.json');
const tagSlugs = new Set(legacy.tags.map((t) => t.slug));
const pageSlugs = new Set(pages.map((p) => p.slug));
unique(tagTargets, 'tag', 'tag-targets');
for (const t of tagTargets) {
  const w = `tag-targets ${t.tag}`;
  if (!tagSlugs.has(t.tag)) err(`${w}: no such tag in legacy.json`);
  if (!(postSlugs.has(t.interim) || catSlugs.has(t.interim))) err(`${w}: interim /${t.interim}/ is not an existing post or hub`);
  if (!(pageSlugs.has(t.final) || postSlugs.has(t.final))) err(`${w}: final /${t.final}/ is not in pages.json or an existing post`);
  for (const x of [t.interim, t.final]) if (redirectSources.has(x)) err(`${w}: /${x}/ is itself redirected, which would make a chain`);
  if (t.interim === t.final) notes.push(`${w}: interim and final are the same, no need to list it`);
}

// Measured lines (scripts/build_tracks.py): one per segment, running from its `from` stop to its `to` stop.
// A line that starts far from its stop means the trail graph snapped to the wrong path or the file is stale.
const TRACK_END_M = 250;
if (existsSync(new URL('tracks.json', dir))) {
  const tracks = load('tracks.json').segments;
  const m = (p, s) => Math.hypot((p[0] - s.lon) * 111320 * Math.cos((27.85 * Math.PI) / 180), (p[1] - s.lat) * 110574);
  for (const g of segments) {
    const t = tracks[g.id];
    if (!t) { err(`tracks.json: no line for segment ${g.id}; rerun scripts/build_tracks.py`); continue; }
    if (!(t.line?.length >= 2) || !(t.km > 0)) { err(`tracks.json ${g.id}: empty line`); continue; }
    if (!!t.approx !== !!g.approx) err(`tracks.json ${g.id}: approx differs from segments.json; rerun scripts/build_tracks.py`);
    const [a, b] = [t.line[0], t.line[t.line.length - 1]];
    if (STOP.has(g.from) && m(a, STOP.get(g.from)) > TRACK_END_M) err(`tracks.json ${g.id}: line starts ${Math.round(m(a, STOP.get(g.from)))} m from ${g.from}`);
    if (STOP.has(g.to) && m(b, STOP.get(g.to)) > TRACK_END_M) err(`tracks.json ${g.id}: line ends ${Math.round(m(b, STOP.get(g.to)))} m from ${g.to}`);
  }
  for (const id of Object.keys(tracks)) if (!segments.some((g) => g.id === id)) err(`tracks.json: line for unknown segment ${id}`);
  // Lines are anchored to the stop altitudes, so climb and descent cover at least the difference between the ends
  // (10 m allowance: the hysteresis that keeps DEM noise out of the totals).
  for (const g of segments) {
    const t = tracks[g.id];
    if (!t || !STOP.has(g.from) || !STOP.has(g.to)) continue;
    const net = STOP.get(g.to).alt - STOP.get(g.from).alt;
    if (t.up < net - 10 || t.down < -net - 10) err(`tracks.json ${g.id}: +${t.up} / -${t.down} m does not cover the ${net} m between the stops; rerun scripts/build_tracks.py`);
  }
} else err('tracks.json missing; run scripts/build_tracks.py');

if (notes.length) {
  console.log(`khumbu data: ${notes.length} altitude note(s) for review`);
  for (const n of notes) console.log(`  - ${n}`);
}
if (errors.length) {
  console.error(`khumbu data: ${errors.length} error(s)`);
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}
console.log(`khumbu data: OK (${stops.length} stops, ${segments.length} segments, ${routes.length} routes, ${pages.length} pages, ${tagTargets.length} tag targets, ${sources.length} sources)`);
