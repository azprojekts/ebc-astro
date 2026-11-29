import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const HUBS = ['everest-base-camp-trek', 'trekking-basics', 'altitude-sickness', 'trekking-food', 'everest-trekking-pictures'] as const;

const posts = defineCollection({
  // one folder per legacy slug: src/content/posts/<slug>/index.md → /<slug>/
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date(),
      type: z.enum(['post', 'page']),
      layout: z.enum(['article', 'gallery']),
      hub: z.enum(HUBS),
      categories: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      // banner above the article: archived = "written in 20xx", medical = stronger health notice, none = off
      notice: z.enum(['archived', 'medical', 'none']).default('archived'),
      // Khumbu routes the post belongs to (src/data/khumbu/routes.json ids); used by route pages and Related from step 12.10
      routes: z.array(reference('routes')).optional(),
      cover: image().optional(),
      legacy: z.object({ wpId: z.number() }),
      draft: z.boolean().default(false),
    }),
});

// ---------- Khumbu route data (src/data/khumbu) ----------
// One source for altitudes, coordinates and itineraries. The same JSON files are imported directly by
// src/lib/khumbu.ts (also in the browser); these collections validate them at build time, and
// scripts/check-khumbu.mjs checks references, trail connections and the DEM tolerance before the build.
const range = z.tuple([z.number().positive(), z.number().positive()]).refine(([a, b]) => a <= b, 'min must not exceed max');
const srcList = z.array(reference('sources')).optional();

const sources = defineCollection({
  loader: file('src/data/khumbu/sources.json'),
  schema: z.object({
    type: z.enum(['map', 'dem', 'operator', 'blog', 'guidebook', 'wiki', 'gps']),
    title: z.string(),
    url: z.url(),
    checked: z.iso.date(),
  }),
});

const stops = defineCollection({
  loader: file('src/data/khumbu/stops.json'),
  schema: z.object({
    code: z.string().regex(/^[a-z]{2,4}$/),
    name: z.string(),
    aka: z.array(z.string()).optional(),
    kind: z.enum(['village', 'viewpoint', 'summit', 'pass', 'camp']),
    alt: z.number().int(),
    lat: z.number(),
    lon: z.number(),
  }),
});

// Why each stop's altitude is what it is: OSM, DEM sample, published values with sources. Same ids as stops.
const evidence = defineCollection({
  loader: file('src/data/khumbu/evidence.json'),
  schema: z.object({
    osm: z.string().regex(/^(node|way)\/\d+$/),
    osmEle: z.number().int().optional(),
    dem: z.number().int(),
    published: z.array(z.object({ alt: z.number().int(), src: z.array(reference('sources')).min(1) })).min(1),
    note: z.string().optional(),
    review: z.string().optional(),
    accepted: z.string().optional(), // a DEM difference over 50 m kept on purpose, with the decision
  }),
});

const segments = defineCollection({
  loader: file('src/data/khumbu/segments.json'),
  schema: z.object({
    from: reference('stops'),
    to: reference('stops'),
    kind: z.enum(['trail', 'glacier', 'pass', 'hike']),
    approx: z.boolean().optional(),
    km: range.optional(),
    hours: range.optional(),
    src: srcList,
    osm: z.array(z.string()).optional(),
    note: z.string().optional(),
  }),
});

const routes = defineCollection({
  loader: file('src/data/khumbu/routes.json'),
  schema: z.object({
    name: z.string(),
    status: z.enum(['live', 'draft']),
    direction: z.string().optional(),
    start: reference('stops').optional(), // where day 0 begins, if not where day 0 ends (e.g. land at Lukla, sleep in Phakding)
    note: z.string().optional(),
    days: z.array(z.object({
      stop: reference('stops'),
      via: z.array(reference('stops')).optional(), // places passed on the way that matter (a pass, or the start of a day hike)
      hikes: z.array(reference('stops')).optional(),
      note: z.string().optional(),
      km: range.optional(),
      hours: range.optional(),
      src: srcList,
    })).min(2),
  }),
});

export const collections = { posts, sources, stops, evidence, segments, routes };
