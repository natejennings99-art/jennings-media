# Booking link for the free 15-minute call

Right now the site has a **call-back form** (people leave their number, you call them).
It does **not** have a "pick a time yourself" calendar yet, because no booking page exists.
The button is built and waiting. It shows up on **/book-a-call** and **/start** as soon as
you add the link. Until then the live site just hides it.

## Option A: Google Calendar (free with your Gmail) — recommended

1. Open <https://calendar.google.com> signed in as your Jennings Media Gmail.
2. Click **+ Create** (top left) → **Appointment schedule**.
3. Fill in:
   - Title: `Free 15-minute call — Jennings Media`
   - Duration: **15 minutes**
   - General availability: the hours you really pick up the phone (the site says Mon–Fri, 9am–6pm)
   - **Booking settings**: buffer 10 minutes after; max bookings per day 6; book at least 4 hours ahead
   - **Booking form**: ask for first name, last name, email, **phone number** (turn it on, required),
     and one question: "What do you want help with? (photo, video, social content)"
   - Location: **Phone call** (you call them)
4. Click **Save**. Click the schedule on your calendar → **Share** → copy the
   **booking page link**. It looks like `https://calendar.app.google/…`.

## Option B: Calendly (free plan)

1. Sign up at <https://calendly.com/signup> with the same Gmail, connect your Google Calendar.
2. New event type → **One-on-One** → name `Free 15-minute call`, 15 min, location **Phone call**
   (Calendly asks the invitee for their number).
3. Copy the link, like `https://calendly.com/your-name/15min`.

## Put the link on the site

Render → service **jennings-media** → **Environment** → **+ Add Environment Variable**:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_BOOKING_URL` | the link you copied (must start with `https://`) |

Then **Save, rebuild, and deploy**. Check: open jennings-media.com/book-a-call. A
"Pick a time on Nate's calendar" button should sit at the top of the right-hand column.

Paste the same link into your email signature and Instagram bio if you like.
