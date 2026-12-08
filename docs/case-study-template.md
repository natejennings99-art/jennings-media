# Case study template (task 51)

Written 2026-12-07. Fill this in after each job. It takes about 15 minutes.

Rules:
- Use plain words and short sentences.
- **Results: only real numbers the client confirmed in writing.** If you don't have them, leave the section out. Never guess, round up or promise.
- Don't publish anything until the client OKs it in writing (see the end).

The field names in `code font` match the site's data file
(`src/lib/content/case-studies.ts`). Keep them as they are.

---

## Step 1: Ask the client (6–8 questions)

Send these by email or ask on a short call. Write down their exact words.

1. What made you look for help with photos or video?
2. What was hard before we worked together?
3. Why did you pick Jennings Media?
4. What was the shoot day like for you and your team?
5. What do you like most about what we made?
6. Have you seen any change since you started posting it? (Only if you have real numbers you're happy to share.)
7. Would you recommend us? What would you tell a friend?
8. Can we quote you by name? What title should we use?

Pick one or two lines from their answers for the quote. Fix spelling only. Don't change what they said.

## Step 2: Gather the photos and video

- [ ] Before and after (old photo vs. our photo), if there is a "before"
- [ ] 3–6 best frames from the job (sharp, no faces without a release)
- [ ] One still from a video, if we made video
- [ ] Client's OK to show their logo or name (written)
- [ ] Releases on file for anyone clearly shown
- [ ] Nothing private in frame (mail, screens, addresses, license plates)
- [ ] Files renamed simply, e.g. `client-name-1.jpg`, and saved to `public/media/case-studies/`

## Step 3: Fill in the template

Copy everything inside the box and fill in each line.

```
slug:        [short-name-with-dashes, e.g. groom-guy-tampa]
client:      [Business name]
industry:    [ONE of: Real estate / Restaurants / Gyms & fitness /
              Salons & beauty / Retail / Events / Hospitality /
              Home services / Other]
city:        [e.g. Tampa, St. Pete, Clearwater, Washington DC]
services:    [list, e.g. Monthly Content Package, Short vertical videos]
date:        [YYYY-MM, month the work was delivered]

summary:     [One line. What we made and for whom.
              e.g. "A month of photos and reels for a Tampa barbershop."]

problem:     [The job. 1–3 short sentences. What the client needed
              and why. Use their words if you can.]

whatWeDid:
  - [Step 1, e.g. "Planned the shot list on a 15-minute call"]
  - [Step 2, e.g. "Shot the chairs, the team and the details in one morning"]
  - [Step 3, e.g. "Cut four vertical videos for Instagram and TikTok"]

delivered:
  - label: [e.g. Edited photos]         count: [e.g. 40]
  - label: [e.g. Short vertical videos] count: [e.g. 4]
  - label: [e.g. Drone stills]          count: [e.g. 5]

results:     (OPTIONAL — delete this whole block if the client
              has not confirmed real numbers in writing)
  - label: [e.g. "Bookings in the month after"]  value: [the exact number the client sent]
  - label: [what was measured]                    value: [the number]
  Source of the numbers: [who sent them, and when]

quote:       (OPTIONAL — only with the client's written OK)
  text: ["Their exact words."]
  name: [First and last name, or first name only if they prefer]
  role: [e.g. Owner, Groom Guy]

images:
  - src: [/media/case-studies/name-1.jpg]  alt: [what's in the photo, e.g. "Barber chair by the front window"]
  - src: [/media/case-studies/name-2.jpg]  alt: [...]
  - src: [/media/case-studies/name-3.jpg]  alt: [...]

published:   [false until the client OKs it in writing, then true]
```

Tips:
- `summary` is one line. It shows on cards and in Google.
- `alt` text says what is in the picture, for people who can't see it. Not "image 1".
- `delivered` counts must match what we actually sent.
- If you're not sure about a fact, leave it out.

## Step 4: Get permission to publish

Send this to the client by email, with a link to or a copy of the filled-in
case study and the images. Keep their reply.

> Hi [NAME], here's the short write-up of our work together that we'd like
> to put on jennings-media.com, with the photos attached. Please reply
> "Approved" if we can publish it as written, including your business name,
> logo, quote and the photos. If you want anything changed or left out, just
> tell us. You can ask us to take it down at any time.
> Thanks, Nate, Jennings Media, (571) 317-3211

- [ ] Client replied "Approved" (date: ________, saved in: ________)
- [ ] Any changes they asked for are made
- [ ] Set `published: true`

If the client says no, keep the file with `published: false`. Don't use
their name, logo or quote anywhere.

---

## How to put it on the site

Copy your filled-in template into a chat with Claude and ask it to add it to
`src/lib/content/case-studies.ts` (the case study page at
`/case-studies/<name>` builds itself from that file).

Also tell Claude where the images are, so it can check they are in
`public/media/case-studies/`.
