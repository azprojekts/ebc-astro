// Words for /everest-base-camp-via-gokyo-and-cho-la/. Every number on the page (distance, climb, altitude,
// hours) comes from src/data/khumbu; the text here stays free of figures that the data already gives, so the two
// cannot drift apart. HTML is limited to <p>, <a>, <strong> and <em>. Sources: ids in src/data/khumbu/sources.json.
// Draft of 29 Nov 2026 for Alberts to check against his own trip (decision 36).
import type { RouteText } from './types';

export const PAGE = {
  route: 'gokyo-cho-la-ebc',
  slug: 'everest-base-camp-via-gokyo-and-cho-la',
  title: 'Everest Base Camp via Gokyo and Cho La: day-by-day route',
  h1: 'Everest Base Camp via Gokyo and Cho La',
  description: 'Fifteen days from Lukla: up the Gokyo valley, Gokyo Ri, over Cho La to the Khumbu, Base Camp and Kala Patthar. Distance, climb and an elevation profile for every day, with a GPX file.',
  written: '2026-11-29', // set to the publishing date when the page goes live
};

export const INTRO = `<p>Instead of walking up and down the same valley, this route climbs the quieter Gokyo valley first, crosses the Cho La pass into the Khumbu, reaches Everest Base Camp and Kala Patthar, and comes back down the classic trail. You see the Gokyo lakes, the Ngozumpa Glacier and four of the world's 8,000-metre peaks from Gokyo Ri, then the Khumbu Icefall and Everest from Kala Patthar, and only the first two days and the last two are on the same trail.</p>
<p>The price is one hard day: Cho La is a high, steep pass with a small glacier on its east side. Gokyo first is the better direction for most people, because the valley's short stages spread the acclimatization and you climb the loose west side of the pass instead of coming down it. Alberts walked it this way, over Cho La from Thagnak to Dzongla.</p>`;

/** Title and text for each day, by day number (routes.json, gokyo-cho-la-ebc). */
export const DAYS: Record<number, { title: string; text: string; photo?: { src: string; caption: string } }> = {
  0: {
    title: 'Fly to Lukla',
    text: `<p>The flight to Tenzing-Hillary Airport is short and depends on the weather: flights go in the morning, and cloud can hold them for hours or days, so keep a spare day at each end of the trip. In the busy seasons many flights leave from Manthali (Ramechhap), a long drive from Kathmandu. More in <a href="/everest-trekking-starts-in-lukla/">Everest trekking starts in Lukla</a>.</p>
<p>This plan sleeps in Lukla. If you land early, walking on to Phakding the same afternoon is easy and lower, which suits the advice for the first night.</p>`,
  },
  1: {
    title: 'Lukla to Phakding',
    text: `<p>A gentle start. The trail drops from Lukla to the Dudh Kosi and follows the river north through small villages, past mani walls, prayer wheels and the first suspension bridges. Walk to the left of mani walls and chortens, as the Sherpas do. Phakding is a row of lodges on both banks of the river, and it is lower than Lukla: the first night of the trek is a step down, which helps.</p>`,
  },
  2: {
    title: 'Phakding to Namche Bazaar',
    text: `<p>The trail crosses the river several times on the way to Monjo, where permits are checked at the entrance to Sagarmatha National Park. After Jorsale comes the last stretch by the river and the high Hillary Suspension Bridge, then the long climb through pine forest to Namche, the hardest climb so far. Go slowly. On a clear day Everest shows itself for the first time from a viewpoint about an hour below the town.</p>
<p>Namche Bazaar is the trading town of the Khumbu, built in a bowl above the valley, with lodges, bakeries and gear shops.</p>`,
  },
  3: {
    title: 'Namche: Hotel Everest View and back',
    text: `<p>An acclimatization day: climb high, sleep low. The usual walk goes up the steep path past the old Syangboche airstrip to Hotel Everest View, built in 1971, for tea on the terrace and a wide view of Everest, Lhotse, Ama Dablam and Thamserku. You are back in Namche by lunchtime, with time for the Sherpa Culture Museum above the town and, on Saturdays, the weekly market. For a longer day, the loop over Khumjung is below.</p>`,
  },
  4: {
    title: 'Namche to Dole over Mong La',
    text: `<p>The Gokyo trail leaves the Everest Base Camp trail at Sanasa, just past Kyangjuma, and climbs to Mong La, a chorten on a ridge with one of the best views of Ama Dablam, Kangtega and Thamserku. Then the trail drops steeply to the Dudh Kosi at Phortse Thanga and climbs again through rhododendron and birch forest to Dole. Near the top the trees thin out and Cho Oyu appears at the head of the valley. Two climbs and one big descent make this a long day.</p>`,
  },
  5: {
    title: 'Dole to Machhermo',
    text: `<p>A short day. The trail climbs steadily along the side of the valley, high above the river, through Luza and summer pastures with stone-walled yak yards, and juniper scrub takes the place of the forest. Machhermo is a cluster of lodges in a side valley, known for a yeti story: in 1974 a young herder said a yeti had attacked her and her yaks near the village.</p>
<p>Arrive early and walk a little way up the slope above the lodges in the afternoon, for the view up the valley to Cho Oyu. The porters' rescue post that used to give a daily altitude talk here closed in 2020, so do not count on medical help in the valley: if anyone feels unwell, the answer is to go down.</p>`,
  },
  6: {
    title: 'Machhermo to Gokyo',
    text: `<p>Over a low ridge to the farm buildings of Pangka, down to the stream that drains the Ngozumpa Glacier, then a steep climb beside the glacier's end moraine and over a small bridge to the first lake, Longponga Tsho. The trail runs along the second lake and reaches Gokyo, a group of lodges on the shore of the third and largest lake, Dudh Pokhari, with Gokyo Ri rising behind it and the grey rubble of the glacier on the other side. The lakes and wetlands are a Ramsar site, protected since 2007.</p>
<p>Arrive by lunchtime. In the afternoon, walk up the moraine behind the lodges and look over the glacier.</p>`,
  },
  7: {
    title: 'Gokyo: Gokyo Ri',
    text: `<p>Gokyo Ri is the hill on the far side of the lake: a zigzag path straight up from the lodges, steep all the way but with no difficulty. Most people start before dawn for the clearest sky. From the prayer flags on top you see four of the world's 8,000-metre peaks, Everest, Lhotse, Makalu and Cho Oyu, with the Ngozumpa Glacier below and the lakes at your feet. Then back down to Gokyo for breakfast.</p>
<p>With energy left, walk to the fourth lake in the afternoon. The fifth lake and Scoundrel's Viewpoint need most of a day: add a second night in Gokyo if you want them (see the walks from Gokyo below).</p>`,
    photo: { src: 'best-pictures-from-gokyo-ri/from-gokyo-ri-1.jpg', caption: 'Gokyo village and the third lake from the slope of Gokyo Ri.' },
  },
  8: {
    title: 'Gokyo to Thagnak across the Ngozumpa Glacier',
    text: `<p>A short day across the Ngozumpa, Nepal's longest glacier. It is covered in rock and gravel, with grey ice cliffs and meltwater ponds. Cairns mark the path, but it moves every season as the ice melts and shifts, so ask at your lodge where the crossing starts this year: that is also why the line on the map is drawn as approximate. On the far side, Thagnak (also Dragnag) is a few lodges at the foot of Cho La.</p>
<p>Use the afternoon to ask the lodge owners about the pass and to find other trekkers to cross with in the morning.</p>`,
  },
  9: {
    title: 'Thagnak to Dzongla over Cho La',
    text: `<p>The hardest day of the route. Start early, before six. The trail climbs a long valley beside the moraine, then the steep west side of the pass: a slope of loose boulders and scree with a few short scrambles near the top. The pass has prayer flags and a view back over the way you came and east to the peaks of the Khumbu.</p>
<p>The east side starts on the Cho La glacier, a gentle slope of snow that is often hard ice in the morning, where microspikes help. A rock step below it can be icy, and then a long rocky descent leads into the Dzongla valley. Read <a href="#cho-la">Crossing Cho La safely</a> before this day.</p>`,
    photo: { src: 'himalayas-pictures/Cho-La-Pass-East-Side-5320-m.jpg', caption: 'The glacier on the east side of Cho La.' },
  },
  10: {
    title: 'Dzongla to Lobuche',
    text: `<p>An easy half day after the pass. The path contours above the Chola Tsho lake, with Cholatse and Taboche across it and Ama Dablam to the south, then joins the main Everest Base Camp trail just below Lobuche. From here on you share the trail with everyone heading for Base Camp. Rest in the afternoon: tomorrow you sleep higher than ever.</p>`,
  },
  11: {
    title: 'Lobuche to Gorak Shep and Everest Base Camp',
    text: `<p>The trail follows the moraine of the Khumbu Glacier with Pumori ahead, crosses the rubble of a side glacier and drops to Gorak Shep, a few lodges on a sandy flat below Kala Patthar. Take a room, eat, and walk on to Base Camp in the afternoon, along the moraine and then on the glacier itself.</p>
<p>Everest's summit cannot be seen from Base Camp. What you see is the Khumbu Icefall, Nuptse and the camp area, busy with tents in the spring climbing season and empty in autumn. Back in Gorak Shep, this is the highest night of the trek.</p>`,
  },
  12: {
    title: 'Kala Patthar at dawn, down to Pheriche',
    text: `<p>Start in the dark for Kala Patthar, the brown hill above Gorak Shep, on a steep, sandy path to a rocky top with prayer flags. From there Everest stands in full view above the Khumbu Icefall, with Nuptse and Lhotse beside it, Pumori behind you and Base Camp far below. See <a href="/best-pictures-from-kala-patthar/">pictures from Kala Patthar</a>.</p>
<p>Back to Gorak Shep for breakfast, then a long way down past Lobuche and the climbers' memorials on the ridge above Thukla to Pheriche. The Himalayan Rescue Association runs an aid post there in spring and autumn, with a daily talk on altitude sickness.</p>`,
    photo: { src: 'best-pictures-from-kala-patthar/from-kala-patthar.jpg', caption: 'On Kala Patthar, above the Khumbu Glacier.' },
  },
  13: {
    title: 'Pheriche to Namche Bazaar',
    text: `<p>A long day, most of it downhill. Past Pangboche, whose monastery is the oldest in the Khumbu, the trail crosses the Imja Khola and climbs through rhododendron forest by Deboche to Tengboche and its large monastery facing Ama Dablam, where the <a href="/best-pictures-of-mani-rimdu-festival/">Mani Rimdu festival</a> is held in autumn. Then a steep descent to the river at Phunki Thanga, the last real climb of the trek up to Kyangjuma, and the level path back to Namche.</p>`,
  },
  14: {
    title: 'Namche to Lukla',
    text: `<p>The last day goes back the way you came: down the long hill to the Hillary Bridge, along the river past Monjo and Phakding, and a final climb up to Lukla that feels longer than it looks. Confirm your flight for the next morning, and keep the spare day: Lukla flights stop when there is cloud.</p>`,
  },
};

/** What the walks from a rest-day base are like (day-walks.json ids). */
export const WALK_TEXT: Record<string, string> = {
  'namche-everest-view': 'The usual acclimatization walk: up past the Syangboche airstrip to the hotel terrace and back the same way.',
  'namche-khumjung-loop': "On from the hotel down to Khumjung, with Sir Edmund Hillary's school and a monastery that keeps a so-called yeti scalp, and back to Namche over the pass above the town.",
  'gokyo-gokyo-ri': 'The classic: before dawn for the view of four 8,000-metre peaks.',
  'gokyo-fourth-lake': 'North along the moraine past small lakes to Thonak Tsho, the deepest of the Gokyo lakes. Fits in an afternoon after Gokyo Ri.',
  'gokyo-fifth-lake': "On past the fourth lake to Ngozumpa Tsho and Scoundrel's Viewpoint on the moraine crest beside it, over the Ngozumpa Glacier towards Cho Oyu, Gyachung Kang and Everest. A full day: plan a second night in Gokyo.",
  'gorak-shep-ebc': 'Along the moraine and onto the glacier to the Base Camp area below the Khumbu Icefall.',
  'gorak-shep-kala-patthar': 'Steep and sandy, best before sunrise for a clear sky; the view of Everest the whole trek builds up to.',
};

export const CHO_LA = `<p>Cho La is the reason this route takes judgement as well as fitness. The pass is above 5,300 metres, the west side is a steep slope of loose rock, and the east side crosses a small glacier that can hold hard ice, and after snowfall hidden crevasses. In good conditions it is a long, hard day with no technical climbing; after heavy snow it can be unsafe or closed.</p>
<p><strong>Before you go up:</strong> ask the lodges in Thagnak (or Dzongla, the other way) about the state of the pass, and cross with other people. In 2026 the Khumbu's local municipality still lets you trek without a guide, although a national rule from 2023 says a guide is required, so check the current position. For Cho La a guide, or at least company, is the sensible choice.</p>
<p><strong>On the day:</strong> start before six, so you are over the pass before the wind and cloud of the afternoon. Carry microspikes for the glacier, poles, warm gloves and enough water and food for the whole crossing. Turn back if the weather turns, and do not cross with any sign of altitude sickness: headache, nausea, unusual tiredness or breathlessness at rest mean going down, not up. More in <a href="/high-altitude-sickness/">high altitude sickness</a>.</p>`;

export const REVERSE = `<p>The route works the other way round too: Lukla to Everest Base Camp on the classic trail, then from Lobuche to Dzongla, over Cho La to Thagnak and across the glacier to Gokyo, and back down the Gokyo valley. Lobuche to Dzongla takes 2 to 3 hours, Dzongla over the pass to Thagnak 5 to 8, and Thagnak to Gokyo 2 to 4.</p>
<p>EBC first means you reach the highest points sooner, so plan the acclimatization days on the Dingboche side with care, and it means going down the loose west side of the pass, which is harder on the knees and in the afternoon often wet with meltwater. Gokyo first suits most trekkers better; EBC first suits those who want Base Camp early in case the weather closes the pass later.</p>`;

/** Sources for facts in the text above, for whoever updates it; not shown on the page (decision 38). */
export const TEXT_SOURCES = [
  'weseektravel-gokyo-ebc', 'guidebook', 'halfway', 'wiki-chola', 'gigaplaces-ngozumpa', 'wiki-gokyolakes',
  'adventuremedic-ippg', 'geographical-yeti', 'ntb-hra', 'risingnepal-hra-2026', 'wiki-tengboche', 'marveltreks-namche',
  'halfway-namche-loop', 'honeyguide-lakes', 'honeyguide-kalapatthar', 'inyourpocket-guide', 'explorersweb-solo',
];

export const TEXT: RouteText = {
  page: { ...PAGE, cover: 'best-pictures-from-gokyo-ri/from-gokyo-ri-1.jpg', coverAlt: 'Gokyo village and the third lake from Gokyo Ri' },
  intro: INTRO,
  days: DAYS,
  walksIntro: 'The two rest days are for acclimatization: walk up in the morning and sleep at the same height as the night before. These are the walks most people choose, measured on the same trails as the rest of the route.',
  walkText: WALK_TEXT,
  profileLabels: ['lukla', 'namche', 'gokyo', 'gokyo-ri', 'cho-la', 'kala-patthar'],
  profileNote: 'Numbers under the profile are days; side walks out and back (Gokyo Ri, Base Camp, Kala Patthar) are drawn where they are walked.',
  sections: [
    { id: 'cho-la', toc: 'Crossing Cho La safely', heading: 'Crossing Cho La safely', html: CHO_LA },
    { id: 'reverse', toc: 'The other direction', heading: 'The other direction: Everest Base Camp first', html: REVERSE },
  ],
};
