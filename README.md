# Everest Base Camp Trek Guide — Astro + Cloudflare

Statiska vietne `everestbasecamptrekguide.com`: Astro 7, izvietota uz Cloudflare Workers (static assets, bez adaptera).

## Komandas
| Komanda | Ko dara |
|---|---|
| `npm install` | uzstāda atkarības (Node ≥ 22.23.4, sk. `.node-version`) |
| `npm run dev` | lokāls izstrādes serveris http://localhost:4321 |
| `npm run build` | pārbauda Khumbu datus un būvē `dist/` |
| `npm run check:data` | tikai Khumbu datu pārbaude |
| `npm run preview` | būvē un palaiž lokāli ar Wrangler (tāpat kā Cloudflare) |
| `python3 scripts/build_redirects.py` | ģenerē `public/_redirects` no `src/data/legacy.json` |

## Struktūra
- `src/content/posts/<slug>/index.md` — 20 ieraksti un lapa 1:1 no WordPress, attēli blakus. URL = `/<slug>/`.
- Frontmatter `notice: archived | medical | none` — brīdinājuma josla raksta augšā (`none` = izslēgta).
- `src/pages/[slug].astro` — ieraksti un kategoriju arhīvi saknē (kā WordPress); `tag/[slug].astro` — birkas.
- `src/pages/tools/` — augstuma profils, izmaksu kalkulators un aklimatizācijas plānotājs.
- `src/lib/planner.ts` — plānotāja pieturas, pārgājieni, sākuma maršruti un tempa pārbaudes (CDC 2026, WMS 2024, NaTHNaC); plānu var dalīt ar `#plan=…` saiti.
- `src/data/khumbu/` — vienīgais avots pieturām, augstumiem, koordinātām, taku posmiem un maršrutiem (sk. tās README); `src/lib/khumbu.ts` tos nolasa. `npm run check:data` (palaižas arī `npm run build` sākumā) pārbauda atsauces, dienu ķēdi un ±150 m pret Copernicus DEM; `scripts/dem_sample.py` atjauno DEM paraugus.
- `src/lib/route.ts` — klasiskā maršruta dienu teksti (augstumi no `src/data/khumbu`); `src/lib/site.ts` — kopīgie iestatījumi (GA4, AdSense un Ahrefs ID, centri).
- `public/wp-content/`, `public/img/` — oriģinālie attēli vecajos URL (saites un Google Images nesalūzt).
- `public/_redirects`, `public/_headers` — Cloudflare pāradresācijas un galvenes.
- `scripts/export_wp.py` — vienreizējais eksports no WordPress REST API (vēsturei).

## Izvietošana
Cloudflare Workers Builds: build `npm run build`, deploy `npx wrangler deploy` (konfigurācija `wrangler.jsonc`).
