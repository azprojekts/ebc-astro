// The words of a route page (src/components/RoutePage.astro). Numbers come from src/data/khumbu; a text module
// gives only what the data cannot: titles, prose, captions and which stops to label on the whole-route profile.
// HTML in the strings is limited to <p>, <a>, <strong> and <em>.
export interface RouteText {
  page: {
    route: string; // id in routes.json
    slug: string; // as in pages.json
    title: string; // <title> without the site name
    h1: string;
    description: string;
    written: string; // ISO date; set to the publishing date when the page goes live
    cover: string; // photo under src/content/posts, for sharing and JSON-LD
    coverAlt: string;
  };
  intro: string;
  days: Record<number, { title: string; text: string; photo?: { src: string; caption: string } }>;
  walksIntro: string;
  walkText: Record<string, string>; // by day-walks.json id
  profileLabels: string[]; // stops named on the whole-route profile
  profileNote: string;
  sections: { id: string; toc: string; heading: string; html: string; photo?: { src: string; caption: string } }[]; // after the walks, in this order
}
