// Words for /gokyo-lakes-trek/ (step 12.6): the 12-day plan "gokyo" from routes.json. Every number on the page
// comes from src/data/khumbu; the figures in the text below are only those the data does not have (the Renjo La
// way back). The days up to Gokyo are the same trail as the first week of /everest-base-camp-via-gokyo-and-cho-la/,
// so the words here are written afresh and do not repeat that page. No source links on the page (decision 38).
import type { RouteText } from './types';

const INTRO = `<p>The Gokyo valley runs beside the classic Everest trail, one valley to the west, and ends at the Ngozumpa Glacier and a chain of turquoise lakes. It shares only the first two days with the Base Camp crowds; after Namche the trail climbs a quieter valley of yak pastures and stone huts, and there is no high pass to cross.</p>
<p>The reward is Gokyo Ri, a brown hill above the third lake with a view of Everest, Lhotse, Makalu and Cho Oyu that rivals the one from Kala Patthar. This plan gives the altitude time: two nights in Namche, two in Machhermo and two in Gokyo, and back down the way you came. For Base Camp as well, see the <a href="/everest-base-camp-via-gokyo-and-cho-la/">route over Cho La</a>.</p>`;

const DAYS: RouteText['days'] = {
  0: {
    title: 'Fly to Lukla',
    text: `<p>Lukla's short airstrip, built on a slope above the valley, is where almost every Khumbu trek begins. Flights land in the calm of the early morning; wind and cloud later in the day often stop them, so expect to wait and build a spare day into the trip.</p>
<p>The first night here is in Lukla. If you land early and feel well, you can walk on to Phakding, which is lower. About the flight and the airstrip: <a href="/everest-trekking-starts-in-lukla/">Everest trekking starts in Lukla</a>.</p>`,
  },
  1: {
    title: 'Lukla to Phakding',
    text: `<p>Most of the way runs gently down to the Dudh Kosi and along it, on stone steps and paths shared with porters and pack animals. Kusum Kangguru shows above the valley. When a yak train comes, step to the uphill side of the trail and let it pass. Keep the stones carved with prayers on your right as you pass them. A short, easy day to get used to the rhythm of the trail.</p>`,
  },
  2: {
    title: 'Phakding to Namche Bazaar',
    text: `<p>A day in two halves. The first follows the river past the waterfall at Benkar to Monjo and the gate of the national park. The second starts at the Hillary Suspension Bridge, high above the meeting of the Dudh Kosi and the Bhote Kosi, and climbs a forested ridge all the way to Namche. Set a slow, steady pace and drink often.</p>
<p>Namche fills a steep bowl, with Kongde Ri to the west and Thamserku to the east.</p>`,
  },
  3: {
    title: 'Namche: Hotel Everest View and back',
    text: `<p>The first acclimatization day. The plan's walk climbs to Hotel Everest View on the ridge above the town and comes back down to sleep. For a shorter morning, the Sagarmatha National Park visitor centre on the hill above Namche has displays on the park's wildlife and Sherpa life, and the open ground in front of it looks out to Nuptse, Everest, Ama Dablam and Thamserku. A longer day over Khumjung is described below.</p>`,
  },
  4: {
    title: 'Namche to Dole',
    text: `<p>The level path out of Namche reaches Kyangjuma, and just beyond it, at Sanasa, the Gokyo trail turns uphill to the chorten of Mong La. Ahead the upper Dudh Kosi opens up, with the village of Phortse on its shelf across the valley. Then comes a long drop to the river at Phortse Thanga, where the path to Phortse village branches off, and a climb on the upper path through rhododendron and juniper to Dole, a few lodges in a meadow beside a side stream. Permits are checked on the way.</p>`,
  },
  5: {
    title: 'Dole to Machhermo',
    text: `<p>A short day, kept short on purpose. Above Dole the forest ends and the trail climbs over open, grassy shoulders past the stone huts of Luza, with the river far below and Kangtega and Thamserku behind you. Machhermo sits in a side valley below Kyajo Ri, sheltered from the wind. You arrive by midday: eat, rest, and let the body catch up.</p>`,
  },
  6: {
    title: 'Machhermo: rest day',
    text: `<p>A second night at the same height before the step up to Gokyo. Use the morning for an easy walk uphill and back, for example along the slope on the north side of the village, where the view opens up the valley towards Cho Oyu; climbing a little and sleeping low again is the point of the day. Spend the afternoon resting and drinking.</p>
<p>Lodge owners still tell the Machhermo yeti story: in 1974 a young woman herding yaks here said one attacked her and killed several of her animals.</p>`,
  },
  7: {
    title: 'Machhermo to Gokyo',
    text: `<p>Into the high valley. Beyond the farm huts of Pangka the trail drops to a stream, then climbs stone steps beside the end moraine of the Ngozumpa Glacier into a different landscape of rock, ice and water. The first lake is small and green; the second is long, and Cho Oyu rises at the head of the valley beyond it. Gokyo, once a summer yak settlement, is a cluster of lodges beside the third lake.</p>
<p>The six main lakes are fed by the glacier and form the highest freshwater lake system in the world. In the afternoon, climb the moraine wall behind the lodges for the first look across the glacier.</p>`,
  },
  8: {
    title: 'Gokyo: Gokyo Ri',
    text: `<p>Leave in the dark with a head torch: most people take two to three hours to the top, on a path that zigzags up the steep brown hillside without any scrambling. From the prayer flags the view runs from Cho Oyu in the north, over the grey ribbon of the Ngozumpa Glacier, to Everest, Lhotse and Makalu in the east. Gokyo and its lakes lie straight below.</p>
<p>Back for breakfast. In the afternoon, rest, or walk north to the fourth lake. The fifth lake takes a full day; if you want it, add a night here.</p>`,
    photo: { src: 'best-pictures-from-gokyo-ri/from-gokyo-ri-5.jpg', caption: 'Morning sun on the prayer flags at the top of Gokyo Ri.' },
  },
  9: {
    title: 'Gokyo to Dole',
    text: `<p>Mostly downhill, back past the lakes and down through Machhermo to Dole. Going down, the view faces the other way: Kangtega and Thamserku ahead, and on a clear morning Ama Dablam. The loss of height makes the legs feel light and sleep comes easier at Dole.</p>
<p>A harder way back crosses from Pangka to the east side of the valley and goes through Na, Thare and Thore to Phortse; it is not part of this plan.</p>`,
  },
  10: {
    title: 'Dole to Namche Bazaar',
    text: `<p>Down through the forest to the river at Phortse Thanga, then the one real climb of the day, back up to Mong La: steep, and slow on tired legs. From the chorten the path traverses the hillside back to Kyangjuma and Namche, with Ama Dablam over your shoulder for most of the way.</p>`,
  },
  11: {
    title: 'Namche to Lukla',
    text: `<p>Down the long forested ridge to the river, along the Dudh Kosi through Monjo and Phakding, and up the last climb to Lukla. Plan to arrive in the afternoon and confirm your flight: planes leave in the morning, and only if the weather allows.</p>`,
  },
};

const WALK_TEXT: Record<string, string> = {
  'namche-everest-view': "Up past the old Syangboche airstrip to the hotel's terrace, one of the first good views of Everest, and back down to Namche for lunch.",
  'namche-khumjung-loop': "A longer morning: from the hotel down to Khumjung, where Sir Edmund Hillary's school stands, then back to Namche over the low pass above the town.",
  'gokyo-gokyo-ri': 'The main reason to come: up before sunrise and back for breakfast.',
  'gokyo-fourth-lake': 'An easy walk north along the moraine to Thonak Tsho, the largest and deepest of the Gokyo lakes.',
  'gokyo-fifth-lake': "Past the fourth lake to Ngozumpa Tsho and the moraine crest beside it, called Scoundrel's Viewpoint, over the glacier towards Cho Oyu and Gyachung Kang. Plan a whole day and an extra night in Gokyo.",
};

const RENJO = `<p>Instead of walking back down the valley, strong trekkers can cross the Renjo La, the pass on the ridge west of Gokyo, and return through the Bhote Kosi valley and Thame. The pass is about 5,360 metres high, and the crossing to Lungden on the far side is a long day of 7 to 10 hours. From the top you look back over the Gokyo lakes and the glacier to Everest, Lhotse and Makalu; stone steps built by the local communities lead down the west side.</p>
<p>From Lungden it is about 5 to 6 hours down the valley to Namche, through Thame, the village where Tenzing Norgay grew up, with its old monastery on the hillside. Cross only when you are well acclimatized, after Gokyo Ri, and ask in Gokyo about snow on the pass. This way back is not part of the plan above and is not drawn on the map.</p>`;

const EBC = `<p>Gokyo and Everest Base Camp lie in neighbouring valleys. To see both, cross the Cho La from Gokyo to the Khumbu side: the <a href="/everest-base-camp-via-gokyo-and-cho-la/">route via Gokyo and Cho La</a> does this in 15 days. The classic way to Base Camp is on the <a href="/everest-base-camp-trek/">Everest Base Camp trek</a> page, and the three routes are compared on the <a href="/everest-region-trek-routes/">routes</a> page.</p>`;

export const TEXT: RouteText = {
  page: {
    route: 'gokyo',
    slug: 'gokyo-lakes-trek',
    title: 'Gokyo Lakes and Gokyo Ri trek: day-by-day route',
    h1: 'Gokyo Lakes and Gokyo Ri trek',
    description: 'Twelve days from Lukla up the quiet Gokyo valley to the turquoise lakes and Gokyo Ri, and back. Distance, climb and an elevation profile for every day, with a GPX file.',
    written: '2026-11-29', // set to the publishing date when the page goes live
    cover: 'best-pictures-from-gokyo-ri/from-gokyo-ri-3.jpg', // Alberts's photo (confirmed 29 Nov 2026)
    coverAlt: 'The third Gokyo lake from Gokyo Ri',
  },
  intro: INTRO,
  days: DAYS,
  walksIntro: 'Two of the three rest days come with a classic walk: up in the morning, back down to sleep at the same height. These are the ones most trekkers choose, measured on the same trails as the route.',
  walkText: WALK_TEXT,
  profileLabels: ['lukla', 'namche', 'dole', 'machhermo', 'gokyo-ri'],
  profileNote: 'Numbers under the profile are days; the walks to Hotel Everest View and up Gokyo Ri are drawn where they are walked.',
  sections: [
    { id: 'renjo-la', toc: 'Back over Renjo La', heading: 'Back over Renjo La', html: RENJO, photo: { src: 'best-pictures-from-gokyo-ri/from-gokyo-ri-3.jpg', caption: 'The third lake from Gokyo Ri, looking towards the Renjo La.' } },
    { id: 'ebc', toc: 'Adding Everest Base Camp', heading: 'Adding Everest Base Camp', html: EBC },
  ],
};
