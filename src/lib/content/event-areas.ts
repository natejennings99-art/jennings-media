/**
 * /events/[area]: event photography pages for three Hillsborough suburbs.
 *
 * Why these three: Search Console shows "event photography westchase fl" style searches
 * with no clicks, and /events names Westchase, Brandon and Town 'n' Country without saying
 * anything specific about them.
 *
 * Rules for this file:
 *  - Each page is written for its own area: different kinds of events, different places,
 *    different things to plan for. No shared paragraphs with a city name swapped in.
 *  - The places listed are well-known public venues, named so a planner can picture the
 *    area. They are NOT clients and we do not say we have shot there. Published event work
 *    lives on /events and /work.
 *  - No prices (event coverage is quoted on the call), no results, no reviews.
 *  - Photos are from our own published client events, captioned as what they are.
 */
import type { Photo } from "./photos";
import type { Faq } from "./seo";

export type EventArea = {
  slug: string;
  name: string;
  /** <title>, 43 characters or fewer (the layout adds " | Jennings Media"). */
  seoTitle: string;
  description: string;
  label: string;
  h1: [string, string];
  intro: string;
  /** The kinds of events this area actually hosts. */
  eventTypes: { title: string; body: string }[];
  /** Public places people hold events here, and what each means for the shoot. */
  places: { name: string; kind: string; plan: string }[];
  /** Area-specific planning notes. */
  notes: string[];
  faqs: Faq[];
  photos: Photo[];
  photosCaption: string;
  nearby: string[];
};

const p = (file: string, alt: string, h = 1067): Photo => ({ src: `/media/photos/${file}.jpg`, alt, w: 1600, h });

export const EVENT_AREA_PAGES: EventArea[] = [
  {
    slug: "westchase",
    name: "Westchase",
    seoTitle: "Westchase Event Photographer & Video",
    description: "Event photography and video in Westchase, FL: golf outings, neighborhood nights, shop openings and company gatherings. Recap the same week. Book a free call.",
    label: "Event photography · Westchase, FL",
    h1: ["Event photography", "in Westchase."],
    intro:
      "Westchase events are close to home: a golf outing, a neighborhood night in West Park Village, a shop opening, a company get-together. We photograph and film them, and send a short recap video the same week so you can share it while people still remember the day.",
    eventTypes: [
      { title: "Golf outings and charity scrambles", body: "Tee-off, the foursomes, the putting contest and the awards. A golf day is spread over 18 holes, so we plan a route with you instead of guessing where the action is." },
      { title: "Neighborhood and HOA nights", body: "Movie nights, holiday markets and seasonal parties. Mostly outdoors, mostly at dusk, and full of families, so we work fast and stay out of the way." },
      { title: "Shop openings and anniversaries", body: "Ribbon cuttings and first-day crowds for shops and restaurants. You get photos for your Google listing and a short vertical video for Instagram." },
      { title: "Company gatherings", body: "Team lunches, client appreciation evenings and awards for the offices around Westchase and Citrus Park. Group photos, candids and a few portraits people can use afterwards." },
    ],
    places: [
      { name: "Westchase Golf Club", kind: "Golf outings, banquets", plan: "A cart and a shot list by hole. Midday sun is harsh on the course, so awards photos work best in shade or indoors." },
      { name: "West Park Village", kind: "Street events, shop openings", plan: "Tree-lined streets and storefronts. Evening light is best, and we keep the crew small on the sidewalks." },
      { name: "Glencliff Park", kind: "Community nights, family events", plan: "Open grass with little shade. We bring fast lenses for dusk and plan group photos before the sun goes down." },
      { name: "Ed Radice Sports Complex", kind: "Tournaments, team days", plan: "Several fields at once. Tell us which games matter and we schedule around them." },
      { name: "Upper Tampa Bay Park", kind: "Picnics, outdoor gatherings", plan: "Shelters and water views. Check the county's permit rules for your group size before booking a crew." },
    ],
    notes: [
      "Westchase sits northwest of Tampa International Airport. Drone video is possible at some addresses and not at others, so we check the exact spot before we promise aerials.",
      "Most Westchase events are outdoors and end at sunset. If you want a group photo of everyone, put it on the schedule early, before people leave and the light goes.",
      "Golf clubs, parks and HOAs often have their own rules for outside photographers. Ask your venue contact, and we will follow whatever they need.",
    ],
    faqs: [
      { q: "Do you photograph golf outings in Westchase?", a: "Yes. We cover the start, the foursomes on the course, contests and the awards. Tell us the format and the number of players on the call and we will plan the route." },
      { q: "Can you fly a drone at a Westchase event?", a: "Sometimes. Westchase is close to Tampa International Airport, so we check each address first and tell you up front if it cannot be flown. We also never fly over a crowd." },
      { q: "How fast do we get photos and video?", a: "We send a short recap video and vertical highlights the same week, with the edited photo gallery." },
      { q: "What does event coverage cost?", a: "It depends on the hours and whether you want photo, video or both. We give you one clear price on a free 15-minute call, before you commit to anything." },
    ],
    photos: [p("2-silos-garden", "Outdoor evening crowd at a Right Fit Realty client event"), p("right-fit-table", "Welcome table at a Right Fit Realty client event"), p("epg-family", "Families at an Elevate Property Group team night")],
    photosCaption: "From client events we shot for Right Fit Realty and Elevate Property Group. These were not in Westchase; they show how we cover an outdoor evening and a family crowd.",
    nearby: ["Citrus Park", "Oldsmar", "Odessa", "Keystone", "Carrollwood", "Town 'n' Country"],
  },
  {
    slug: "brandon",
    name: "Brandon",
    seoTitle: "Brandon, FL Event Photographer & Video",
    description: "Event photography and video in Brandon, FL: banquets, fundraisers, business expos, quinceañeras and team outings. Recap video the same week. Book a free call.",
    label: "Event photography · Brandon, FL",
    h1: ["Event photography", "in Brandon."],
    intro:
      "Brandon events tend to be bigger and indoors: a banquet hall, a fundraiser dinner, a business expo, a milestone birthday. Indoor rooms mean mixed light and a tight schedule, which is where it helps to hire someone who shoots events for a living.",
    eventTypes: [
      { title: "Banquets, galas and fundraisers", body: "Arrivals, the room before guests sit, speakers, awards and the dance floor. We ask for the run of show ahead of time so we are in place for each moment." },
      { title: "Business expos and networking events", body: "Booths, speakers and handshakes. Exhibitors and sponsors usually want their own photos, so we plan a pass of every booth." },
      { title: "Quinceañeras and milestone birthdays", body: "The entrance, the family, the dances and the details. We can add a portrait corner so every guest goes home with a good photo." },
      { title: "Team outings", body: "Bowling, golf bays and company picnics. Relaxed coverage: candids, a group photo and a short video your team will actually share." },
      { title: "Church and school events", body: "Graduations, banquets and community days. We work quietly and follow the rules of the room." },
    ],
    places: [
      { name: "The Regent", kind: "Galas, banquets, weddings", plan: "A formal banquet venue. Light is needed once the room lights drop, and we look over the room before guests arrive." },
      { name: "Center Place Fine Arts & Civic Association", kind: "Community events, recitals, shows", plan: "Small rooms and gallery walls. A quiet camera and no flash during performances." },
      { name: "Florida State Fairgrounds", kind: "Expos, trade shows, festivals", plan: "Huge halls and long walks. We need a floor plan, a badge and a list of the booths or stages that matter." },
      { name: "Topgolf Tampa", kind: "Team outings, client nights", plan: "Bays in a row and bright screens. We shoot down the line of bays and take the group photo before the food arrives." },
      { name: "Buckhorn Springs Golf & Country Club", kind: "Golf outings, receptions", plan: "Course and clubhouse in one place. A cart for the round and indoor light for the awards." },
    ],
    notes: [
      "Banquet rooms in Brandon are often lit with colored uplights and a DJ rig. That looks great in person and hard on camera, so we bring our own light for speeches and portraits.",
      "Brandon and Valrico traffic on State Road 60 and I-75 is slow at rush hour. We arrive early enough to photograph the empty room, which planners and venues like to have.",
      "Some venues ask outside vendors for paperwork before the day. Send us your venue contact after the call and we will sort it out with them directly.",
    ],
    faqs: [
      { q: "Do you cover banquets and fundraisers in Brandon?", a: "Yes. Send us the run of show and the list of people who must be photographed, such as speakers, sponsors and award winners. We plan the evening around it." },
      { q: "Can you photograph a quinceañera or a milestone birthday?", a: "Yes. We cover the entrance, the family photos, the dances and the details, and we can set up a simple portrait corner for guests." },
      { q: "Can sponsors get their own photos?", a: "Yes. Tell us who the sponsors are and we will photograph their signs, their tables and their people, and put those photos in a separate folder for you to send." },
      { q: "Do you bring lighting?", a: "Yes. Indoor halls are usually dark or lit in color, so we bring small lights for speeches, group photos and portraits." },
      { q: "What does it cost?", a: "It depends on the hours and whether you want photo, video or both. You get one clear price on a free 15-minute call." },
    ],
    photos: [p("epg-group-1", "Team at a step-and-repeat wall, Elevate Property Group", 1457), p("epg-suite-bar", "Suite bar at an Elevate Property Group team night"), p("2-silos-stage", "Stage at a Right Fit Realty client event")],
    photosCaption: "From client events we shot for Elevate Property Group and Right Fit Realty. These were not in Brandon; they show a step-and-repeat wall, an indoor party and a stage.",
    nearby: ["Valrico", "Riverview", "Seffner", "Lithia", "FishHawk", "Bloomingdale"],
  },
  {
    slug: "town-n-country",
    name: "Town 'n' Country",
    seoTitle: "Town 'n' Country Event Photographer",
    description: "Event photography and video in Town 'n' Country, Tampa: hotel meetings near the airport, Rocky Point waterfront parties, family celebrations. Book a free call.",
    label: "Event photography · Town 'n' Country, Tampa",
    h1: ["Event photography", "in Town 'n' Country."],
    intro:
      "Town 'n' Country sits between Tampa International Airport and the bay. That makes it a place for two very different kinds of events: business meetings in the hotels near the airport, and waterfront parties on Rocky Point at sunset. We cover both.",
    eventTypes: [
      { title: "Hotel meetings and conferences", body: "Speakers, breakout rooms and people talking in the hallway. Companies fly teams into Tampa for these, so the photos need to work on LinkedIn and in the company newsletter." },
      { title: "Waterfront receptions on Rocky Point", body: "Sunset over the bay, then a party. The good light lasts about twenty minutes, so we plan group photos and couple photos around it." },
      { title: "Family celebrations", body: "Quinceañeras, birthdays, baby showers and anniversaries in halls and backyards. Family photos first, while everyone is fresh, then the party." },
      { title: "Youth sports and park days", body: "Tournaments and end-of-season parties. Action photos, team photos and the trophy moment." },
    ],
    places: [
      { name: "The Westin Tampa Bay", kind: "Conferences, receptions", plan: "Meeting rooms and a bay view. We split time between the stage and the terrace, and check the hotel's vendor rules first." },
      { name: "Rocky Point Golf Course", kind: "Golf outings", plan: "A course beside the bay. A cart, a hole-by-hole plan and awards in the shade." },
      { name: "Skyway Park", kind: "Tournaments, team days", plan: "Several fields at once. Give us the schedule and the teams that matter." },
      { name: "Ben T. Davis Beach", kind: "Sunset gatherings, casual parties", plan: "Open beach on the Courtney Campbell Causeway. Wind and low sun, so we shoot with the sun behind us and keep audio simple." },
      { name: "Countryway Golf Club", kind: "Outings, small receptions", plan: "A neighborhood course. Easy to cover in a half day." },
    ],
    notes: [
      "Town 'n' Country is right next to Tampa International Airport. Drone flights here are tightly limited and often not possible at all, so plan on ground-level video unless we tell you otherwise.",
      "Planes pass low and often. For speeches outdoors we put a microphone on the speaker, so the recap video has clean sound.",
      "Sunset over the bay is the best backdrop in the area. If you want it in your photos, tell us on the call and we will build the schedule around that day's sunset time.",
    ],
    faqs: [
      { q: "Do you cover company meetings near Tampa airport?", a: "Yes. We photograph speakers, sessions and the room, and send the gallery and a recap video the same week, sized for LinkedIn and your website." },
      { q: "Can you fly a drone in Town 'n' Country?", a: "Usually not. The area is beside Tampa International Airport, where drone flights are tightly limited. We check every address, and most events here are filmed from the ground." },
      { q: "Can you time photos for the sunset on Rocky Point?", a: "Yes. Tell us the date and we look up the sunset time, then plan group and couple photos for the twenty minutes before it." },
      { q: "Do you photograph family parties?", a: "Yes. Quinceañeras, birthdays, showers and anniversaries. We take the family photos first, then cover the party." },
      { q: "What does it cost?", a: "It depends on the hours and whether you want photo, video or both. You get one clear price on a free 15-minute call." },
    ],
    photos: [p("suite-sunset", "Party at sunset, Elevate Property Group team night"), p("epg-ballpark-portrait", "Guest portrait at an Elevate Property Group team night"), p("2-silos-taproom", "Indoor crowd at a Right Fit Realty client event")],
    photosCaption: "From client events we shot for Elevate Property Group and Right Fit Realty. These were not in Town 'n' Country; they show sunset light, a guest portrait and an indoor crowd.",
    nearby: ["Rocky Point", "Westshore", "Bay Crest Park", "Sweetwater Creek", "Dana Shores", "Westchase"],
  },
];

export const findEventArea = (slug: string) => EVENT_AREA_PAGES.find((a) => a.slug === slug) ?? null;

/** What every event booking includes, in plain words. Mirrors EVENT_OFFERS on /events. */
export const EVENT_AREA_STEPS = [
  { title: "Book a call", body: "A free 15-minute call. Tell us the date, the place and what you want to remember." },
  { title: "We plan it with you", body: "A simple shot list and a schedule, checked with your venue." },
  { title: "We shoot the event", body: "Photo, video or both. A small crew that stays out of the way." },
  { title: "You get it the same week", body: "A recap video, vertical highlights and the edited photo gallery." },
] as const;
