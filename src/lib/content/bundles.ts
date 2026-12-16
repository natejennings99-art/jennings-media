/**
 * The two bundle pages with Tampa Maids Cleaning (tampamaidscleaning.com), the cleaning
 * company with the same owner as Jennings Media.
 *
 * Tampa Maids prices below are copied from that business's own price file
 * (Cleaning Business/business.json, read on 2026-12-03) and are whole US dollars.
 * tests/lead-tasks.test.ts compares them with that file when it is on the machine, so a
 * price change there fails a test here instead of going stale on the page.
 *
 * Rules:
 *  - The bundle itself has no price yet: BUNDLE_PRICE is null, shown as [PRICE] while you
 *    work on the site and "Quoted on your call" on the live site. Set it here when decided.
 *  - Say only what Tampa Maids publishes about itself: flat prices and what a visit includes.
 *    Never describe Tampa Maids as insured, bonded, licensed or background-checked.
 *  - Each company does and bills its own part. Say so.
 */
export const TAMPA_MAIDS = {
  name: "Tampa Maids Cleaning",
  short: "Tampa Maids",
  url: "https://tampamaidscleaning.com",
  /** "Vacation Rental Turnover": flat price per turn. */
  turnover: { min: 95, max: 180 },
  /** "Move-In / Move-Out": flat price for an empty home. */
  moveOut: { min: 280, max: 650 },
  turnoverWindow: "11:00 AM to 4:00 PM, Monday to Saturday",
} as const;

/** Whole US dollars for the two services together, or null until the owner sets one. */
export const BUNDLE_PRICE: { airbnb: number | null; realtor: number | null } = { airbnb: null, realtor: null };

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const range = (r: { min: number; max: number }) => `${usd(r.min)} to ${usd(r.max)}`;

export const RELATIONSHIP = `${TAMPA_MAIDS.name} is a separate company with the same owner as Jennings Media. Each company does its own part and sends its own bill. You can book either one on its own.`;

export const AIRBNB_BUNDLE = {
  path: "/airbnb-photos-and-cleaning",
  title: "Airbnb Photos + Turnover Cleaning, Tampa Bay",
  description: "For Tampa Bay Airbnb and Vrbo hosts: a turnover clean from Tampa Maids, then listing photos by Jennings Media while the place is spotless. One call sets up both.",
  intro: "New listing, or photos that no longer match the place? Tampa Maids cleans and resets the rental, and we photograph it the same day, before the next guest arrives. One call sets up both.",
  steps: [
    { title: "Tell us about the rental", body: "Where it is, how many bedrooms, and a day with no guest in it." },
    { title: "Tampa Maids cleans and resets", body: "A full turnover clean with the beds re-made and towels re-set, inside your check-out and check-in window." },
    { title: "We photograph it", body: "Every room and the outside, right after the clean, while it looks its best." },
    { title: "You get your photos", body: "Edited and sized for Airbnb, Vrbo and your own site." },
  ],
  photoGets: ["Edited photos of every room and the outside", "A short video walk-through you can share", "Drone photos of the property and what is nearby, where flying is allowed", "Photos sized for Airbnb, Vrbo and your own site"],
  cleanGets: ["A 28-point vacation rental turnover checklist", "Full linen strip, re-make and towel re-set", "A photo of every room before they leave", "Same-day turn inside your check-out and check-in window"],
  faqs: [
    { q: "Why do the clean and the photos together?", a: "A rental never looks better than it does right after a turnover. Doing both on the same day means the photos show the place at its best, and you only block one day on your calendar." },
    { q: "Do I have to use Tampa Maids for every turnover afterwards?", a: "No. The bundle is one clean and one photo shoot. If you want Tampa Maids for regular turnovers after that, you set it up with them." },
    { q: "Who do I pay?", a: "Each company bills its own part. Tampa Maids bills the clean and Jennings Media bills the photos. You see both prices before anything is booked." },
    { q: "What does a turnover clean cost?", a: `Tampa Maids publishes a flat price per turn, from ${range({ min: 95, max: 180 })} depending on the size of the rental. Some areas add a drive-time charge, which they show in your quote.` },
    { q: "Where is this offered?", a: "Around Tampa, St. Petersburg and Clearwater, including the beach towns. Tell us where the rental is and we will confirm both companies cover it." },
    { q: "Can I just book photos?", a: "Yes. Photos, video and drone for a rental can be booked on their own." },
  ],
} as const;

export const REALTOR_BUNDLE = {
  path: "/listing-media-and-pre-sale-clean",
  title: "Listing Photos + Pre-Sale Clean, Tampa Bay",
  description: "For Tampa Bay agents: Tampa Maids cleans the home, then Jennings Media shoots the listing photos, video and drone. Clean one day, shoot the next. One call sets up both.",
  intro: "Photos only look as good as the home does that day. Tampa Maids cleans the house first, and we shoot the listing photos, video and drone the next day. One call sets up both, and your seller has one less thing to arrange.",
  steps: [
    { title: "Send the address", body: "And the date you want to go live. We work back from there." },
    { title: "Tampa Maids cleans", body: "The day before the shoot, so floors, glass, kitchens and baths are ready for the camera." },
    { title: "We shoot the listing", body: "Photos, and video, drone or a floor plan if you want them." },
    { title: "You get your media", body: "Photos the next morning, sized for the MLS. Films and reels in about 48 hours." },
  ],
  cleanNotes: ["Empty home: the flat move-in / move-out clean, which covers inside cabinets, the oven, the fridge, interior windows and a final floor scrub", "Lived-in home: a one-time clean, quoted by Tampa Maids for the size of the home", "Lived-in home add-ons: interior windows, inside the oven, inside the fridge"],
  faqs: [
    { q: "Why clean before the photos?", a: "Cameras notice what people walk past: dust on a dark floor, streaks on glass, water spots on a tap. A clean the day before means we spend the shoot on the home, not on hiding things." },
    { q: "Who do I, or my seller, pay?", a: "Each company bills its own part. Tampa Maids bills the clean, to you or to your seller, and Jennings Media bills the media. You see both prices before anything is booked." },
    { q: "What does the clean cost?", a: `For an empty home, Tampa Maids publishes a flat move-in / move-out price from ${range({ min: 280, max: 650 })}, by size and condition. For a lived-in home they quote a one-time clean for the size of the home.` },
    { q: "How soon can it happen?", a: "Tell us your go-live date on the call. We confirm a clean day and a shoot day within one business day." },
    { q: "Does the home need to be staged?", a: "No. The clean and the shoot work for empty, staged and lived-in homes. For a lived-in home we send a short prep list so the rooms are tidy before the cleaners arrive." },
    { q: "Can I book only the media?", a: "Yes. Listing photos, video and drone can be booked on their own, with prices listed online." },
  ],
} as const;

/** /instagram-audit: the five things we look at, in the order a new visitor meets them. */
export const INSTAGRAM_AUDIT = {
  path: "/instagram-audit",
  title: "Free 5-Point Instagram Audit for Tampa Businesses",
  description: "Send your Instagram handle and get five plain notes back: your bio, your link, your grid, your Reels and how people contact you. Free. No login needed.",
  points: [
    { title: "Your name and bio", body: "Can a stranger tell what you do and where you are in three seconds? Does your name line use the words people search for?" },
    { title: "Your link", body: "Where does it go, and can someone book, call or buy in one tap once they get there?" },
    { title: "Your first nine posts", body: "The top of your grid is your shop window. We look at what it says about you before anyone reads a caption." },
    { title: "Your Reels", body: "How your last few videos open, whether they make sense with the sound off, and whether they show your place and your people." },
    { title: "How people reach you", body: "Contact buttons, highlights, pinned posts and what happens when someone sends a message." },
  ],
  steps: [
    { title: "Send your handle", body: "The form takes about a minute. We only look at what is public, so we never need your password." },
    { title: "Nate looks at your page", body: "A person, not a tool. Five things, in the order a new visitor sees them." },
    { title: "You get five notes", body: "By text or email: one short note per point, and the one thing we would fix first." },
  ],
  faqs: [
    { q: "Is it really free?", a: "Yes. There is nothing to buy and no card to enter. If the notes are useful and you want help with the fixes, you can ask. If not, keep the notes." },
    { q: "Do you need my password or access to my account?", a: "No. We only look at what anyone can see on your public page. Never give your Instagram password to anyone offering an audit." },
    { q: "What do I get back?", a: "Five short notes in plain words, one for each point, plus the one change we would make first. No scores and no long report." },
    { q: "Will this get me more followers?", a: "We cannot promise that, and nobody honestly can. The notes are about making your page clearer for the people who already find it, so more of them call, book or visit." },
    { q: "Who is it for?", a: "Local businesses around Tampa, St. Petersburg and Clearwater: restaurants, gyms, salons, shops and real estate agents. One audit per business." },
  ],
} as const;

/** /referral. `reward` stays null until the owner decides one; the page then shows [REWARD] in dev only. */
export const REFERRAL = {
  path: "/referral",
  title: "Refer a Business to Jennings Media",
  description: "Know a restaurant, gym, salon or agent in Tampa Bay who needs photos or video? Send them our way in one minute. We look after the people you send.",
  reward: null as string | null,
  steps: [
    { title: "Ask them first", body: "Check they are happy for you to pass on their name and number." },
    { title: "Send the form", body: "Your name, their name and business, and the best way to reach them." },
    { title: "We take it from there", body: "Nate contacts them within one business day and mentions you sent them. No hard sell." },
    { title: "You hear back", body: "We let you know how it went." },
  ],
  who: ["Real estate agents and teams with listings to shoot", "Restaurants, bars and cafes", "Gyms and fitness studios", "Salons, barbershops and spas", "Airbnb and vacation rental hosts", "Anyone planning a company or community event"],
  faqs: [
    { q: "Who can I refer?", a: "Any business or agent around Tampa, St. Petersburg and Clearwater, or in the Washington, DC area, who needs photos, video or social content." },
    { q: "Do they have to buy anything?", a: "No. A referral starts with a free 15-minute call. If we are not a fit for them, we say so." },
    { q: "Will you tell them I sent them?", a: "Yes, unless you ask us not to. People are more comfortable taking a call when they know who it came from." },
    { q: "What do you do with their details?", a: "We use them once, to get in touch about their photos or video. We do not add them to a mailing list or pass them on." },
  ],
} as const;
