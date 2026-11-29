// Khumbu stops: the single source for names, altitudes and coordinates used by the tools and pages.
// Data: src/data/khumbu/stops.json (sources, OSM and DEM checks in the same file; see its README).
// Imported at build time and in the browser (acclimatization planner), so keep this module small:
// segments, routes and sources are not imported here.
import data from '../data/khumbu/stops.json';

export interface KhumbuStop {
  id: string; code: string; name: string; kind: string; alt: number; lat: number; lon: number;
}

const ALL = data as KhumbuStop[];
const BY_ID = new Map(ALL.map((s) => [s.id, s]));
const BY_CODE = new Map(ALL.map((s) => [s.code, s]));

/** Stop by id ("namche"); unknown ids throw, so a typo stops the build. */
export function stop(id: string): KhumbuStop {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`Unknown Khumbu stop "${id}"`);
  return s;
}

/** Stop by its short code ("na"), as used in planner links. */
export function byCode(code: string): KhumbuStop {
  const s = BY_CODE.get(code);
  if (!s) throw new Error(`Unknown Khumbu stop code "${code}"`);
  return s;
}

/** Shown on the tool pages as "Altitudes last checked …". */
export const LAST_CHECKED = '29 November 2026';

export const alt = (id: string) => stop(id).alt;
export const fmt = (n: number) => n.toLocaleString('en-US');
/** "Kala Patthar, 5,644 m" */
export const label = (id: string) => `${stop(id).name}, ${fmt(alt(id))} m`;
