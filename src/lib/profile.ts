// Elevation profile models for /tools/elevation-profile/: one per route, built at build time.
// classic: prose and the day 8–9 plans from route.ts (unchanged since 26 Nov 2026).
// gokyo, gokyo-cho-la-ebc: routes.json days; titles and notes are made from the data until the route pages
// (steps 12.6 and 12.7) bring written notes.
import routes from '../data/khumbu/routes.json';
import segments from '../data/khumbu/segments.json';
import { DAYS, PLANS, type Day, type Hike, type PlanId } from './route';
import { stop, fmt } from './khumbu';
import { passesBetween } from './khumbu-graph';
import { decode, evaluate, routePlan } from './planner';
import { dayMeasure, legsFor, measureLegs, routeById, type Measure } from './khumbu-tracks';

// Measured on the trail lines (src/data/khumbu/tracks.json, the same as the GPX files): distance to 0.1 km,
// climb and descent to 10 m. Walking times stay the published ones.
const r10 = (n: number) => fmt(Math.round(n / 10) * 10);
const walk = (m: Measure) => (m.km < 0.05 ? { km: '', climb: '' } : { km: `${m.km.toFixed(1)} km`, climb: `+${r10(m.up)} / \u2212${r10(m.down)} m` });

export interface Card { label: string; title: string; note: string; over: boolean; sleepTxt: string; change: string; high: string; time: string; km: string; climb: string }
export interface Spike { variant?: string; kind: 'hike' | 'pass'; x: number; from: number; to: number; label: string; color: string; anchor: 'start' | 'end' | 'middle'; dx: number }
export interface RouteProfile {
  id: string; button: string; aria: string; n: number; step: number; sel: number;
  variants: { id: string; label: string; summary: string }[]; variant: string;
  cards: Record<string, Card[]>; shorts: string[]; sleeps: number[]; rest: boolean[]; path: string; spikes: Spike[];
  stats: { high: Hike; top: Hike & { day: number }; rests: string[]; overs: number };
}

export const y = (a: number) => +(280 - (a - 2400) * 0.073529).toFixed(1);
const xOf = (step: number) => (i: number) => +(60 + i * step).toFixed(1);
const signed = (g: number) => `${g > 0 ? '+' : g < 0 ? '−' : '±'}${fmt(Math.abs(g))} m`;
const num = (v: number) => fmt(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
const range = (r?: number[], unit = '') => (r ? (num(r[0]) === num(r[1]) ? `${num(r[0])}${unit}` : `${num(r[0])}–${num(r[1])}${unit}`) : '');
const HIKES = new Set(segments.filter((g) => g.kind === 'hike').map((g) => `${g.from}>${g.to}`));
const short = (name: string) => name.replace(/ Bazaar$/, '');
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0] ?? '');
const colorOf = (a: number) => (a >= 5300 ? '#C2410C' : '#1C6E7D');
const isOver = (gain: number, prev: number, cur: number) => gain > 500 && Math.max(prev, cur) > 3000;
const top = (hs: Hike[]) => hs.reduce<Hike | undefined>((a, h) => (!a || h.alt > a.alt ? h : a), undefined);

function stats(sleeps: number[], names: string[], highs: Hike[], rest: boolean[], overs: number) {
  const max = Math.max(...sleeps);
  const day = sleeps.indexOf(max);
  return {
    high: top(highs)!,
    top: { name: names[day], alt: max, day },
    rests: [...new Set(names.filter((_, i) => rest[i]).map(short))],
    overs,
  };
}

// ---------- classic: the original page, now one of three ----------
function classic(): RouteProfile {
  const n = DAYS.length;
  const step = 880 / (n - 1);
  const X = xOf(step);
  const ids = Object.keys(PLANS) as PlanId[];
  const daysFor = (plan: PlanId) => DAYS.map((d, i) => ({ ...d, ...(i === 8 ? PLANS[plan].d8 : i === 9 ? PLANS[plan].d9 : {}), i }) as Day & { i: number });
  const CL = routeById('classic');
  const card = (d: Day & { i: number }, prev?: Day): Card => {
    const gain = prev ? d.sleep - prev.sleep : 0;
    const h = top(d.hikes ?? []);
    const m = measureLegs(legsFor(d.i ? CL.days[d.i - 1].stop : undefined, { stop: CL.days[d.i].stop, hikes: (d.hikes ?? []).map((x) => x.id!) }));
    return {
      ...walk(m),
      label: `Day ${d.i}${d.rest ? ' (rest day)' : ''}`, title: d.title, note: d.note, over: !!prev && isOver(gain, prev.sleep, d.sleep),
      sleepTxt: `${fmt(d.sleep)} m`, change: !prev ? '—' : signed(gain), high: h ? `${h.name}, ${fmt(h.alt)}\u00a0m` : '', time: d.time ?? range(CL.days[d.i].hours, ' h'),
    };
  };
  const cards = Object.fromEntries(ids.map((p) => { const ds = daysFor(p); return [p, ds.map((d, i) => card(d, ds[i - 1]))]; }));
  const base = daysFor('ebc');
  const spikes: Spike[] = [];
  for (const i of [3, 6]) for (const h of DAYS[i].hikes ?? []) spikes.push({ kind: 'hike', x: X(i), from: y(DAYS[i].sleep), to: y(h.alt), label: `${h.name} ${fmt(h.alt)}`, color: '#1C6E7D', anchor: 'middle', dx: 0 });
  for (const p of ids) for (const i of [8, 9]) {
    const ds = daysFor(p);
    (ds[i].hikes ?? []).forEach((h, k, arr) => {
      const off = arr.length > 1 ? (k ? 10 : -10) : 0;
      const left = off < 0 || (i === 8 && arr.length === 1);
      const label = h.name === 'Everest Base Camp' ? `EBC ${fmt(h.alt)}` : `${h.name} ${fmt(h.alt)}`;
      spikes.push({ variant: p, kind: 'hike', x: X(i) + off, from: y(ds[i].sleep), to: y(h.alt), label, color: '#C2410C', anchor: left ? 'end' : 'start', dx: left ? -8 : 8 });
    });
  }
  const sleeps = base.map((d) => d.sleep);
  const rest = base.map((d) => !!d.rest);
  const names = routes.find((r) => r.id === 'classic')!.days.map((d) => stop(d.stop).name);
  const highs = ids.flatMap((p) => daysFor(p).flatMap((d) => d.hikes ?? []));
  return {
    id: 'classic', button: 'Classic, 12 days', aria: 'Sleeping altitude and day hikes by day from Lukla to Kala Patthar and back',
    n, step, sel: 8, variant: 'ebc', variants: ids.map((p) => ({ id: p, label: PLANS[p].label, summary: PLANS[p].summary })),
    cards, shorts: base.map((d) => d.short), sleeps, rest, path: sleeps.map((s, i) => `${i ? 'L' : 'M'}${X(i)},${y(s)}`).join(' '), spikes,
    stats: stats(sleeps, names, highs, rest, cards.ebc.filter((c) => c.over).length),
  };
}

// ---------- routes from routes.json ----------
function fromData(id: string, button: string, aria: string, sel: number): RouteProfile {
  const r = routes.find((x) => x.id === id)!;
  const n = r.days.length;
  const step = 880 / (n - 1);
  const X = xOf(step);
  const cards: Card[] = [];
  const spikes: Spike[] = [];
  const highs: Hike[] = [];
  const sleeps = r.days.map((d) => stop(d.stop).alt);
  const names = r.days.map((d) => stop(d.stop).name);
  // Rest days as the acclimatization planner counts them, so both tools agree: a night above 3,000 m no higher than
  // the night before, on the way up. "stay" marks a second night at the same stop.
  const ev = evaluate(decode(routePlan(r.days, (s) => stop(s).code))!);
  const rest = ev.days.map((d) => d.rest);
  const stay = r.days.map((d, i) => i > 0 && d.stop === r.days[i - 1].stop);
  r.days.forEach((d, i) => {
    const s = stop(d.stop);
    const prev = i ? stop(r.days[i - 1].stop) : null;
    const gain = prev ? s.alt - prev.alt : 0;
    const via = prev ? passesBetween(prev.id, s.id) : [];
    const hikes = (d.hikes ?? []).map((h) => stop(h));
    const notes: string[] = [];
    let title: string;
    if (!prev) {
      title = s.id === 'lukla' ? 'Fly Kathmandu to Lukla' : `Lukla to ${s.name}`;
      notes.push('Land at Tenzing-Hillary Airport. Most itineraries walk on the same day.');
    } else if (prev.id === s.id) {
      title = hikes.length ? `${short(s.name)}: ${hikes.map((h) => h.name).join(' and ')}` : `${short(s.name)}: rest day`;
      notes.push(hikes.length
        ? `${hikes.map((h) => `${h.name} (${fmt(h.alt)} m)`).join(' and ')} as a day hike, then back down to sleep in ${short(s.name)}.`
        : `A second night in ${short(s.name)} to acclimatize before going higher.`);
    } else {
      title = `${short(prev.name)} to ${short(s.name)}`;
      for (const p of via) notes.push(`Over ${p.name} at ${fmt(p.alt)} m, the highest point of the day.`);
      for (const h of hikes) notes.push(HIKES.has(`${s.id}>${h.id}`)
        ? `On arrival, a walk up to ${h.name} (${fmt(h.alt)} m) and back.`
        : `${h.name} (${fmt(h.alt)} m) from ${short(prev.name)} first, then on to ${short(s.name)}.`);
    }
    if (prev && !d.hours && dayMeasure(r, i).km > 0) notes.push('No published walking time on file for this stage yet.');
    const dayHigh = top([...via.map((p) => ({ name: p.name, alt: p.alt })), ...hikes.map((h) => ({ name: h.name, alt: h.alt }))]);
    if (dayHigh) highs.push(dayHigh);
    cards.push({
      ...walk(dayMeasure(r, i)),
      label: `Day ${i}${stay[i] ? ' (rest day)' : rest[i] ? ' (no height gain)' : ''}`, title, note: notes.join(' '), over: !!prev && isOver(gain, prev.alt, s.alt),
      sleepTxt: `${fmt(s.alt)} m`, change: prev ? signed(gain) : '—', high: dayHigh ? `${dayHigh.name}, ${fmt(dayHigh.alt)}\u00a0m` : '', time: range(d.hours, ' h'),
    });
    hikes.forEach((h) => {
      const x = X(i);
      const next = sleeps[i + 1];
      const anchor = x > 880 || (step < 70 && next !== undefined && next >= h.alt - 400) ? 'end' : 'middle';
      spikes.push({ kind: 'hike', x, from: y(s.alt), to: y(h.alt), label: `${h.id === 'ebc' ? 'EBC' : h.name} ${fmt(h.alt)}`, color: colorOf(h.alt), anchor, dx: anchor === 'end' ? -8 : 0 });
    });
    via.forEach((p) => {
      const x = +((X(i - 1) + X(i)) / 2).toFixed(1);
      spikes.push({ kind: 'pass', x, from: +((y(prev!.alt) + y(s.alt)) / 2).toFixed(1), to: y(p.alt), label: `${p.name} ${fmt(p.alt)}`, color: colorOf(p.alt), anchor: 'middle', dx: 0 });
    });
  });
  highs.push(...names.map((name, i) => ({ name, alt: sleeps[i] })));
  return {
    id, button, aria, n, step, sel, variant: 'base', variants: [], cards: { base: cards },
    shorts: r.days.map((_, i) => `D${i}`), sleeps, rest, path: sleeps.map((s, i) => `${i ? 'L' : 'M'}${X(i)},${y(s)}`).join(' '), spikes,
    stats: stats(sleeps, names, highs, rest, cards.filter((c) => c.over).length),
  };
}

export const PROFILES: RouteProfile[] = [
  classic(),
  fromData('gokyo', 'Gokyo Lakes, 12 days', 'Sleeping altitude and day hikes by day from Lukla to the Gokyo Lakes and Gokyo Ri and back', 8),
  fromData('gokyo-cho-la-ebc', 'Gokyo, Cho La and EBC, 15 days', 'Sleeping altitude, day hikes and Cho La by day from Lukla through Gokyo and over Cho La to Kala Patthar and back', 9),
];

/** All three routes by day, sleeping altitude only, for the comparison chart. */
export const COMPARE = PROFILES.map((p, k) => ({
  id: p.id, name: p.button.replace(/, \d+ days$/, ''), days: p.n, sleeps: p.sleeps,
  color: ['#0F2430', '#1C6E7D', '#C2410C'][k], dash: ['', '7 5', ''][k], width: [2.5, 2.5, 2.5][k],
  top: p.stats.top,
}));
