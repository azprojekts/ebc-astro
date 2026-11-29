// GPX downloads, one per published route: /gpx/everest-base-camp-trek.gpx and so on (file name = the route
// page's slug in src/data/khumbu/pages.json). One track per walking day, waypoints for every night's stop and for
// the summits and passes. Lines: OpenStreetMap (ODbL, attribution in the file); heights: Copernicus GLO-30.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE_NAME } from '../../lib/site';
import { stop, fmt } from '../../lib/khumbu';
import { ATTRIBUTION, GPX_ROUTES, dayLine, dayMeasure, gpxSlug, routeById, routeStops, type Route } from '../../lib/khumbu-tracks';

const SITE = 'https://everestbasecamptrekguide.com';

export const getStaticPaths = (() => GPX_ROUTES.map((id) => ({ params: { file: gpxSlug(id) }, props: { id } }))) satisfies GetStaticPaths;

const KIND: Record<string, string> = { pass: 'Pass', summit: 'Summit', viewpoint: 'Viewpoint', camp: 'Base camp, reached on a day walk' };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const c = (n: number) => n.toFixed(6);

function gpx(r: Route): string {
  const days = r.days.length;
  const { nights, tops } = routeStops(r);
  const nightsAt = new Map<string, number[]>();
  r.days.forEach((d, i) => { if (i > 0 || (r as { start?: string }).start) nightsAt.set(d.stop, [...(nightsAt.get(d.stop) ?? []), i]); });
  const first = (r as { start?: string }).start ? '' : r.days[0].stop;
  const lines = r.days.map((_, i) => dayLine(r, i));
  const all = lines.flat();
  const lat = all.map((p) => p[1]);
  const lon = all.map((p) => p[0]);
  const nightText = (id: string) => {
    const ns = nightsAt.get(id) ?? [];
    const n = ns.length === 1 ? `Night ${ns[0]}` : ns.length ? `Nights ${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}` : '';
    return [id === first ? 'Start, day 0' : '', n].filter(Boolean).join('. ');
  };
  const wpt = (id: string, desc: string, sym: string) => {
    const s = stop(id);
    return `  <wpt lat="${c(s.lat)}" lon="${c(s.lon)}">\n    <ele>${s.alt}</ele>\n    <name>${esc(s.name)}</name>\n    <desc>${esc(desc)}</desc>\n    <sym>${sym}</sym>\n  </wpt>`;
  };
  const trk = r.days.map((d, i) => {
    if (lines[i].length < 2) return '';
    const m = dayMeasure(r, i);
    const prev = r.days[i - 1]?.stop ?? (r as { start?: string }).start!;
    const hikes = ((d as { hikes?: string[] }).hikes ?? []).map((h) => stop(h).name);
    const name = prev === d.stop ? `Day ${i}: ${stop(d.stop).name}${hikes.length ? `, ${hikes.join(' and ')}` : ''}` : `Day ${i}: ${stop(prev).name} to ${stop(d.stop).name}`;
    const desc = `${m.km.toFixed(1)} km, +${fmt(Math.round(m.up / 10) * 10)} m / -${fmt(Math.round(m.down / 10) * 10)} m${hikes.length && prev !== d.stop ? `; includes ${hikes.join(' and ')} out and back` : ''}`;
    const pts = lines[i].map(([x, y, e]) => `      <trkpt lat="${c(y)}" lon="${c(x)}"><ele>${Math.round(e)}</ele></trkpt>`).join('\n');
    return `  <trk>\n    <name>${esc(name)}</name>\n    <desc>${esc(desc)}</desc>\n    <number>${i}</number>\n    <trkseg>\n${pts}\n    </trkseg>\n  </trk>`;
  }).filter(Boolean);
  const approx = r.id !== 'classic' ? ' The crossing of the Ngozumpa glacier between Gokyo and Thagnak changes every season and is drawn approximately.' : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="${esc(SITE_NAME)} (${SITE})" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${esc(`${r.name}, ${days} days`)}</name>
    <desc>${esc(`Day-by-day route from ${SITE_NAME}: one track per walking day, waypoints for each night's stop and the summits and passes. Lines follow OpenStreetMap trails; track heights come from the Copernicus GLO-30 terrain model, waypoint heights are the altitudes used on the site. For planning, not a recorded GPS track: follow the trail and local advice on the ground.${approx} Heights: Copernicus GLO-30 DEM, ${ATTRIBUTION.dem}.`)}</desc>
    <author><name>${esc(SITE_NAME)}</name><link href="${SITE}/"><text>${esc(SITE_NAME)}</text></link></author>
    <copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/1-0/</license></copyright>
    <link href="https://www.openstreetmap.org/copyright"><text>${esc(ATTRIBUTION.osm)}</text></link>
    <link href="${SITE}/tools/elevation-profile/#route=${r.id}"><text>Elevation profile and route map</text></link>
    <time>${ATTRIBUTION.osmDate}</time>
    <bounds minlat="${c(Math.min(...lat))}" minlon="${c(Math.min(...lon))}" maxlat="${c(Math.max(...lat))}" maxlon="${c(Math.max(...lon))}"/>
  </metadata>
${nights.map((id) => wpt(id, nightText(id), 'Lodging')).join('\n')}
${tops.filter((id) => !nights.includes(id)).map((id) => wpt(id, `${KIND[stop(id).kind] ?? 'Viewpoint'}, ${fmt(stop(id).alt)} m`, stop(id).kind === 'summit' ? 'Summit' : 'Scenic Area')).join('\n')}
${trk.join('\n')}
</gpx>
`;
}

export const GET: APIRoute = ({ props }) => new Response(gpx(routeById(props.id as string)), {
  headers: { 'Content-Type': 'application/gpx+xml; charset=utf-8' },
});
