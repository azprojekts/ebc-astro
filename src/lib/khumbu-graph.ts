// Trail graph from src/data/khumbu/segments.json: which way a day's walk goes between two stops,
// and which passes it crosses on the way. Used by the planner in the browser, so it stays small.
import segments from '../data/khumbu/segments.json';
import { stop, type KhumbuStop } from './khumbu';

const ADJ = new Map<string, string[]>();
for (const g of segments) {
  if (g.kind === 'hike') continue;
  for (const [a, b] of [[g.from, g.to], [g.to, g.from]]) {
    if (!ADJ.has(a)) ADJ.set(a, []);
    ADJ.get(a)!.push(b);
  }
}

/** Stops passed through from a to b along the fewest segments, both ends included; [] if not connected. */
export function pathBetween(a: string, b: string): string[] {
  if (a === b) return [a];
  const prev = new Map<string, string>([[a, a]]);
  const queue = [a];
  while (queue.length) {
    const x = queue.shift()!;
    for (const y of ADJ.get(x) ?? []) {
      if (prev.has(y)) continue;
      prev.set(y, x);
      if (y === b) {
        const path = [b];
        while (path[0] !== a) path.unshift(prev.get(path[0])!);
        return path;
      }
      queue.push(y);
    }
  }
  return [];
}

/** Passes on the way from a to b that are higher than both ends, e.g. Cho La between Thagnak and Dzongla. */
export function passesBetween(a: string, b: string): KhumbuStop[] {
  const top = Math.max(stop(a).alt, stop(b).alt);
  return pathBetween(a, b).slice(1, -1).map(stop).filter((s) => s.kind === 'pass' && s.alt > top);
}
