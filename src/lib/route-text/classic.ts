// Words for /everest-base-camp-trek/, the classic route (step 12.8, decision D-R4). The page owns the full day
// text for Lukla – Namche – Tengboche – Dingboche – Gorak Shep – Kala Patthar; the Gokyo and Cho La pages keep
// their own shorter words for the shared days. Every distance, climb, altitude and walking time comes from
// src/data/khumbu; the two sections that need figures build them from the same data. HTML is limited to
// <p>, <a>, <strong>, <em> and one table. Sources: ids in src/data/khumbu/sources.json (TEXT_SOURCES below).
// Draft of 29 Nov 2026 for Alberts to check.
import type { RouteText } from './types';
import { stop, fmt } from '../khumbu';
import { legsFor, measureLegs } from '../khumbu-tracks';
import { PLANS, type PlanId } from '../route';
import evidence from '../../data/khumbu/evidence.json';

const PAGE = {
  route: 'classic',
  slug: 'everest-base-camp-trek',
  title: 'Everest Base Camp trek: 12-day route, map and elevation profile',
  h1: 'Everest Base Camp trek',
  description: 'The classic Everest Base Camp trek from Lukla with Kala Patthar: distance, climb and an elevation profile for every day, a route map and a GPX file.',
  written: '2026-11-29', // set to the publishing date when the page goes live
  cover: 'best-pictures-from-kala-patthar/kala-patthar.jpg', // Alberts to confirm the photo is his
  coverAlt: 'Kala Patthar below Pumori, seen from Gorak Shep',
};

const INTRO = `<p>This is the classic way to Everest Base Camp: from Lukla up the Dudh Kosi and the Imja valley, past Namche Bazaar, Tengboche Monastery and Dingboche, to Base Camp on the Khumbu Glacier and the viewpoint of Kala Patthar, then back down the same valley with a night in Pheriche. The plan below is the one most trekkers follow, with two rest days for the altitude, in Namche and in Dingboche.</p>
<p>The trek needs no climbing skills, and lodges along the whole route give you a bed and meals. What makes it hard is the height: the two highest nights are above the summit of Mont Blanc, so a slow pace matters more than fitness. Kala Patthar, the hill above the last lodges, has the best view of Everest on the trek; from Base Camp itself the summit cannot be seen. Below the route are the articles on this site about the trek: altitude, the Lukla flight, lodges, food, water and internet.</p>`;

const DAYS: RouteText['days'] = {
  0: {
    title: 'Fly to Lukla',
    text: `<p>The trek begins with a short mountain flight to Lukla, a village on a shelf high above the Dudh Kosi with one of the most famous runways anywhere: short and steep, with the hillside at one end and a drop to the valley at the other. Flights go early in the morning and stop when the cloud comes in, so a delay of a day or more is normal; keep a spare day before your flight home. In the main seasons many flights leave from Manthali airport in Ramechhap, a few hours by road from Kathmandu. The flight and the town are covered in <a href="/everest-trekking-starts-in-lukla/">Everest trekking starts in Lukla</a>.</p>
<p>Lukla has lodges, cafés and the last shops with a full range of supplies, and porters and guides can be hired here. This plan spends the first night in Lukla; if you land early, you can walk on to Phakding the same day.</p>`,
  },
  1: {
    title: 'Lukla to Phakding',
    text: `<p>An easy half day to get the legs going. From the arch at the end of Lukla's main street the trail runs down through Chheplung, where the old walking route from Jiri comes in, to the Dudh Kosi, the milk river that drains the Everest glaciers. Expect long mani walls carved with prayers, prayer wheels turned by streams, and trains of yaks and dzos carrying loads up the valley; when they pass, stand on the hill side of the trail. Phakding sits on both banks of the river and is lower than Lukla, so the first night on the trail is easy on the body.</p>`,
  },
  2: {
    title: 'Phakding to Namche Bazaar',
    text: `<p>The first big climb. The trail follows the river north through Benkar to Monjo, where permits are checked at the gate of Sagarmatha National Park, and on to Jorsale, the last village before Namche. Beyond the meeting of the Dudh Kosi and the Bhote Kosi, the high Hillary Bridge crosses the gorge, and the path then climbs through pine forest in long zigzags. Take it slowly and keep drinking. Part way up, a gap in the trees gives the first sight of Everest, a dark summit far behind the Nuptse–Lhotse ridge.</p>
<p>Namche fills a horseshoe-shaped bowl on the hillside: lodges, bakeries, gear shops, money changers and the last real chance to buy anything you forgot.</p>`,
    photo: { src: 'himalayas-pictures/Namche-Bazaar-1.jpg', caption: 'Namche Bazaar in its bowl above the valley.' }, // Alberts to confirm
  },
  3: {
    title: 'Namche: Hotel Everest View and back',
    text: `<p>The first acclimatization day, spent the usual way: higher in the morning, back down to sleep at the same height. Above the town a steep path climbs to the grass airstrip at Syangboche and on to Hotel Everest View, whose terrace looks straight up the valley to Everest, Lhotse and Ama Dablam. Back in Namche there is time to rest, eat and look round; the Saturday market is busiest early in the morning.</p>
<p>The longer loop over the Sherpa villages of Khumjung and Khunde is described with the walks below. On the first day at this height the shorter walk is usually enough.</p>`,
  },
  4: {
    title: 'Namche to Tengboche',
    text: `<p>One of the finest days of the trek. A level path contours round the hillside from Namche, with Ama Dablam ahead and Everest at the head of the valley, to the tea houses of Kyangjuma and Sanasa, where the Gokyo trail turns off. It then drops through forest to the river at Phunki Thenga, a few lodges by a bridge and prayer wheels driven by water, and climbs steadily through rhododendron and fir to the saddle of Tengboche.</p>
<p>Tengboche Monastery is the largest in the Khumbu. It was destroyed by an earthquake in 1934 and by fire in 1989, and rebuilt both times. Visitors can usually join the afternoon prayers: take off your shoes, sit quietly and leave the camera away inside the prayer hall. In October or November the monks perform Mani Rimdu, the masked dances of the Sherpa year. On a clear evening Everest, Lhotse and Ama Dablam turn pink above the monastery.</p>`,
    photo: { src: 'best-pictures-of-mani-rimdu-festival/Mani-Rimdu-3.jpg', caption: 'Monks dancing in the yard of Tengboche Monastery during Mani Rimdu.' }, // Alberts to confirm
  },
  5: {
    title: 'Tengboche to Dingboche',
    text: `<p>A short descent through forest to Deboche, then the trail crosses the Imja Khola on a bridge above a narrow gorge and climbs to Pangboche. The oldest monastery in the Khumbu stands in the upper part of the village, a short detour above the trail. Past Pangboche the trees give way to juniper and the wide, open valley of Somare and Orsho, with Ama Dablam towering on the right.</p>
<p>Above Orsho the trail divides. The left branch goes to Pheriche, where this route comes back down; the right one crosses the Imja Khola again and climbs to Dingboche, a village of lodges and stone-walled fields where barley and potatoes grow in summer. This plan stays two nights, because the next two nights are higher still.</p>`,
  },
  6: {
    title: 'Dingboche: Nangkartshang and back',
    text: `<p>The second acclimatization day. The ridge behind the lodges rises steeply to a viewpoint with prayer flags on the shoulder of Nangkartshang. The path is plain but steep, and slow at this height; turn round wherever you have had enough, as even part of the way helps. From the top Makalu, the fifth-highest mountain on earth, shows at the end of the Imja valley, with Island Peak and the Lhotse wall in front of it, Ama Dablam across the valley, and Taboche and Cholatse to the west. Everest stays hidden behind Lhotse and Nuptse.</p>
<p>Rest in the afternoon. If you would rather walk on the level, the trail up the Imja valley towards Chhukung is gentler and has the same mountains close up.</p>`,
  },
  7: {
    title: 'Dingboche to Lobuche',
    text: `<p>The trail climbs onto the broad terrace above Dingboche and runs almost level high above Pheriche, with Taboche and Cholatse across the valley and Ama Dablam behind you. At Thukla, a few lodges by the stream at the foot of the Khumbu Glacier, stop for tea or lunch before the hardest part of the day, a steep climb up the end moraine of the glacier.</p>
<p>On top, at the Thukla pass, stand dozens of stone memorials to climbers and Sherpas who died on Everest and the peaks around it. The path then follows a meltwater stream beside the moraine to Lobuche, a small group of lodges under Lobuche East, with Nuptse rising at the head of the valley. Lobuche is cold and busy in the season; arrive early and keep warm.</p>`,
  },
  8: {
    title: 'Lobuche to Gorak Shep and Everest Base Camp',
    text: `<p>The highest day of the trek begins along the side of the Khumbu Glacier, with Pumori ahead. The trail is rougher than before, over boulders and up and down the moraine, and the air is thin, so walk slowly. Gorak Shep is a few lodges on the edge of a sandy, dried-up lake bed under Kala Patthar. Take a room, leave your bag and have lunch.</p>
<p>In the afternoon the path to Base Camp follows the crest of the moraine and then drops onto the glacier itself. The camp moves a little every year with the ice. In the spring climbing season, April and May, it is a town of expedition tents at the foot of the Khumbu Icefall; at other times the tents are gone, and what remains is the rocks with prayer flags and painted signs where everyone takes a photo. Everest's summit cannot be seen from the camp, as Nuptse and the West Shoulder hide it. The view of the mountain is tomorrow's walk.</p>`,
    photo: { src: 'best-pictures-from-kala-patthar/kala-patthar.jpg', caption: 'Kala Patthar, the brown hill below Pumori, seen from Gorak Shep.' }, // Alberts to confirm
  },
  9: {
    title: 'Kala Patthar at dawn, down to Pheriche',
    text: `<p>Start in the dark with a head torch and every layer you have. The path from Gorak Shep climbs the sandy flank of Kala Patthar in steep zigzags to the rocky top and its prayer flags. As the light comes, Everest stands right in front of you, closer and higher than anywhere else on the trek, with the Khumbu Icefall, Base Camp and the whole length of the glacier below, and Pumori just behind you. The morning sky is usually the clearest; in the evening the light on Everest is warmer, which is why some trekkers climb the evening before (see below).</p>
<p>Back at Gorak Shep for breakfast, then the long walk down past Lobuche and Thukla to the open valley of Pheriche. The village is windy but lower, and most people sleep well again here. The Himalayan Rescue Association runs an aid post with doctors in Pheriche in the spring and autumn seasons.</p>`,
    photo: { src: 'best-pictures-from-kala-patthar/kala-patthar-top.jpg', caption: 'The top of Kala Patthar, with Pumori behind.' }, // Alberts to confirm
  },
  10: {
    title: 'Pheriche to Namche Bazaar',
    text: `<p>A long day down the valley, but the air feels thicker with every hour. Above Orsho the Pheriche trail meets the trail from Dingboche, then it passes Pangboche and drops to the river below Tengboche. There is a short, steep climb back up to the monastery, a long descent through the forest to Phunki Thenga, and a last climb to Kyangjuma before the level path into Namche. After the high valleys, the forest, the bakeries and a hot shower feel like another country.</p>`,
  },
  11: {
    title: 'Namche to Lukla',
    text: `<p>The last day goes back over the first two: steeply down the forest path to the Hillary Bridge, along the river through Jorsale, Monjo and Phakding, and finally up the hill into Lukla. That last climb feels harder than it looks on the profile. In Lukla, check your flight time with the airline office or your agent in the afternoon, and share a last dinner with your guide and porters if you had them.</p>`,
  },
};

const WALK_TEXT: Record<string, string> = {
  'namche-everest-view': 'The usual first acclimatization walk: steep at first, past the Syangboche airstrip, then tea and the Everest view on the hotel terrace.',
  'namche-khumjung-loop': 'A longer morning: on from Hotel Everest View down to Khumjung, the largest Sherpa village of the Khumbu, with the school Edmund Hillary founded and a monastery that keeps a "yeti scalp", then back over the ridge to Namche.',
  'dingboche-nangkartshang': 'Steep all the way to the prayer flags on the ridge; the view takes in Makalu, Island Peak, Ama Dablam and the Lhotse wall.',
};

// Base Camp and Kala Patthar: the three plans of the elevation profile (route.ts PLANS), measured on the same lines.
const r10 = (n: number) => fmt(Math.round(n / 10) * 10);
const cell = (prev: string, to: string, hikes: { id?: string }[], title: string, time: string) => {
  const m = measureLegs(legsFor(prev, { stop: to, hikes: hikes.map((h) => h.id!) }));
  return `<td><strong>${title}</strong><br>${m.km.toFixed(1)} km, +${r10(m.up)} / −${r10(m.down)} m, ${time}</td>`;
};
const planRow = (id: PlanId) => {
  const p = PLANS[id];
  return `<tr><th scope="row">${p.label}${id === 'ebc' ? ' (this plan)' : ''}</th>${cell('lobuche', 'gorak-shep', p.d8.hikes ?? [], p.d8.title!, p.d8.time!)}${cell('gorak-shep', 'pheriche', p.d9.hikes ?? [], p.d9.title!, p.d9.time!)}</tr>`;
};
const EBC_KP = `<p>Base Camp and Kala Patthar are both walks from Gorak Shep, the last lodges, and there are three ways to fit them into days 8 and 9. This plan uses the first, as most itineraries do.</p>
<table class="rp-table"><thead><tr><th scope="col">Plan</th><th scope="col">Day 8</th><th scope="col">Day 9</th></tr></thead><tbody>${(['ebc', 'kp', 'both'] as PlanId[]).map(planRow).join('')}</tbody></table>
<p>The evening light on Everest is the best for photographs; the morning usually has the clearer sky. Doing both walks on day 8 makes a very long day at the highest point of the trek, and only makes sense if you feel completely well. The <a href="/tools/elevation-profile/">elevation profile</a> shows all three plans.</p>`;

// Kala Patthar's height: the figure used on this site and why older pages say 5,545 m (decision 12).
const kpEv = (evidence as { id: string; dem?: number; published?: { alt: number }[] }[]).find((e) => e.id === 'kala-patthar')!;
const lowKp = Math.min(...kpEv.published!.map((p) => p.alt));
const KP_HEIGHT = `<p>The top of Kala Patthar, where the prayer flags are, is ${fmt(stop('kala-patthar').alt)} metres. GPS measurements in 2006 and 2008 put it there, and the Copernicus terrain model used for the map agrees within a few metres (${fmt(kpEv.dem!)} m). Guidebooks, lodge signs and the older articles on this site often give ${fmt(lowKp)} metres: that figure belongs to a lower point on the same ridge. From Gorak Shep, at ${fmt(stop('gorak-shep').alt)} metres, the climb to the top is about ${fmt(Math.round((stop('kala-patthar').alt - stop('gorak-shep').alt) / 10) * 10)} metres.</p>
<p>Everest Base Camp is given here as ${fmt(stop('ebc').alt)} metres, the traditional figure. The camp sits on the moving Khumbu Glacier, whose surface is melting down, so a reading taken there today can be lower.</p>`;

const OTHER = `<p>Two other routes share the start of this trek. The <a href="/gokyo-lakes-trek/">Gokyo Lakes trek</a> turns off at Sanasa, above Namche, into the quieter Gokyo valley, to the turquoise lakes and Gokyo Ri, with four of the world's 8,000-metre peaks in view. The route to <a href="/everest-base-camp-via-gokyo-and-cho-la/">Everest Base Camp via Gokyo and Cho La</a> joins the two valleys over a high pass and comes back down this trail from Lobuche. All three are compared on <a href="/everest-region-trek-routes/">Everest region trek routes</a>.</p>`;

/** Sources for the facts in the words above (ids in sources.json); not shown on the page (decision 38). */
export const TEXT_SOURCES = [
  'weseektravel', 'marveltreks-namche', 'wiki-tengboche', 'ntb-tengboche', 'wiki-pangboche', 'natgeo-thokla',
  'summitpost-nangkartshang', 'wiki-lobuche', 'honeyguide-kalapatthar', 'wiki-kalapatthar', 'ntb-hra',
];

export const TEXT: RouteText = {
  page: PAGE,
  intro: INTRO,
  days: DAYS,
  walksIntro: 'Namche and Dingboche each get a rest day. These are the walks most trekkers take on them, measured on the same trails as the route: up in the morning, back to the same bed at night.',
  walkText: WALK_TEXT,
  profileLabels: ['lukla', 'namche', 'tengboche', 'dingboche', 'kala-patthar'],
  profileNote: 'Numbers under the profile are days; the walks to Hotel Everest View, Nangkartshang, Base Camp and Kala Patthar are drawn where they are walked.',
  sections: [
    { id: 'ebc-and-kala-patthar', toc: 'Base Camp and Kala Patthar', heading: 'Base Camp and Kala Patthar: which day for which', html: EBC_KP },
    { id: 'kala-patthar-height', toc: 'How high is Kala Patthar?', heading: 'How high is Kala Patthar?', html: KP_HEIGHT },
    { id: 'other-routes', toc: 'Other routes', heading: 'Other routes from Namche', html: OTHER },
  ],
};
