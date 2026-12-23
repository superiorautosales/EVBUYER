# Changelog

New work goes under Unreleased. When we release, it gets a version number and a date.

## Unreleased

## 0.4.1 - 2026-12-22

- Links, the sitemap and sign-in use the project's Vercel address until a domain is set. Before, they pointed at localhost
- `.github/workflows/unpack.yml`: upload one zip to the repo and GitHub replaces the site's files with it

## 0.4.0 - 2026-12-22

One night look built from the freeway map, real Teslas, and more ways to reach a buyer.

### Added

- Messages between the seller and the buyer, in the account and on the desk, with an email each time
- Appointment requests: sellers give a few days and a part of the day, and a buyer sets the time
- Calculators: what you take home after the loan, and trade in or sell with California tax
- ZIP check on the areas page
- Contact form, with an inbox on the desk
- Call buttons in the header, footer, contact page and a bar on phones
- Check recalls link on the desk, and flags for "Wants a time" and "New message"
- Photo credits page

### Changed

- Every photo is now a real Tesla or a real place, under a free license, with its author credited
- Every page sits on the glowing freeway map. The gray grain background and the light theme are gone
- The model picker shows the cars
- Inspections are by appointment only. No hours or street address on the site

### Database

- Run `npm run db:migrate` for `0002_messages_and_appointments.sql`: new `messages` and `contacts` tables, and `visits` can hold a request


## 0.3.0 - 2026-12-22

From a long home page to a 41-page site.

### Added

- 16 local pages under `/locations`, each with its own DMV Tesla numbers, drive, nearest DMV, two local topics and questions
- Areas hub with a freeway map and a comparison table
- Guides: what it's worth, trade in or sell, damaged cars, battery health, the inspection, paperwork
- Sell your Tesla, Guides, About and Contact pages
- Desktop menus, a full phone menu, breadcrumbs, a bigger footer and "read next" links
- `tests/pages.test.ts`: fails on look-alike local pages, broken links, long titles, or a claim the numbers don't back up

### Changed

- The home page is shorter. The FSD checker, the offer demo and the questions live on their own pages
- Loan guide: the 21-day payoff rule is now described for trade-ins, which is what the law covers

## 0.2.0 - 2026-12-22

A new look. Same features and rules underneath.

### Added

- Eleven custom photos: hero, studio car, inspection, freeway and one for each model
- Hero with moving traffic over the photo, and a sign that catches the light
- Car scan: the car drives in and a light checks wheels, self-driving, paint, battery and charging
- Driving scenes that show what FSD, Enhanced Autopilot, Autopilot and a subscription each do
- Offer demo on a phone, from offer to counter to yes
- Icons on every choice, status, photo slot and desk panel
- Your car so far, a summary beside the seller form
- A Pause motion button. Motion also stops for people who turn it off on their device

### Changed

- Dark header, footer and photo sections. Signs have depth and a reflective pattern

## 0.1.0 - 2026-12-22

First working version. Not live yet.

### Added

- Public site: home, five model pages, FSD check, how it works, best place to sell, loan or lease, questions, privacy and terms
- Seller form in five steps with VIN check, self-driving package and computer, FSD transfer question, condition, loan or lease, and the seller's own price
- Seller account with email-code sign-in: offers, accept, counter, decline, photos and papers, booking, history, delete
- Buying desk: work list, search, price breakdown, offers, dealer bids, plan (retail, wholesale or auction), notes, mark as bought
- Price guide and option adjustments that staff edit themselves
- Emails, reminders, offer expiry and a daily job
- Search setup: titles, descriptions, canonical links, sitemap, structured data, share image
- Tests for VINs, pricing, offers, double booking and what sellers can't see
- Clickable one-file preview
