-- Where each lead came from: UTM tags, the outside site that linked to us and the first
-- page they landed on, as sent by the hidden attr_* fields on every public form.
-- Shape: { "utm_source": "instagram", "utm_medium": "social", "utm_campaign": "bio",
--          "referrer": "l.instagram.com", "landing_page": "/links" }  (all keys optional)
-- Until this file is applied the site still saves every lead: the same facts are written
-- under the lead's message instead, and Admin → Contact leads reads them from there.
alter table public.contact_leads
  add column if not exists attribution jsonb;
alter table public.creator_applicants
  add column if not exists attribution jsonb;
