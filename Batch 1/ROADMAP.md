# Roadmap

Take the top open item you can finish. Michael's own to-dos, with steps, are in [EV Offramp HQ](https://app.notion.com/p/43ffcb7058638165bdd4eadc6bd7d24c).

## Now: before launch

- [ ] Michael confirms the business facts marked CONFIRM in `src/config/site.ts`
- [ ] Add dealer license numbers, DZ's address and an inbox in `src/config/site.ts`. The phone is set to (714) 707-2206 for now, and Superior's street address stays off the site
- [x] Inspections by appointment only: sellers ask, a buyer sets the time (0.4.0)
- [ ] Fill the price guide with real numbers
- [ ] Attorney reviews terms, privacy, texts consent and the offer wording
- [ ] GitHub repo, Vercel account, database, private file store and email domain connected
- [ ] One full test sale on the live site, on a phone
- [ ] Add photos of the lot, the team and cars we bought. Your own build more trust than anyone else's
- [ ] Load test photos from a real iPhone (HEIC) and Android

## Next: more offers, less typing

- [ ] License plate lookup, so sellers don't need a VIN (needs a paid data provider)
- [ ] Market price feed for the guide, such as auction or listing data (paid)
- [ ] Text messages for offers and reminders (carrier registration needed first)
- [ ] Bill of sale and e-signing. Check first whether DealrKit's California paperwork can do it
- [ ] Send bought cars to DealrKit inventory
- [ ] Assistant that answers questions and helps finish the form. It never quotes or changes a price
- [ ] Staff roles, so each dealer sees only its own bids
- [ ] Vehicle history report on the desk. Open recalls are one tap away since 0.4.0

## Later: selling cars to the public

- [ ] Listings with the full price shown, as the California CARS Act requires since October 1, 2026
- [ ] The 3-day right to cancel for used cars at $50,000 or less, with the required notice
- [ ] Deposits, financing applications, trade-ins and delivery booking

## Search growth

- [ ] Google Search Console and Business Profile after launch
- [x] 16 Inland Empire local pages with DMV numbers (0.3.0)
- [ ] Add a real photo and one bought car, with the seller's permission, to each local page. That's what will set them apart most
- [ ] Next local pages once these are indexed: Riverside, Corona, Highland, Loma Linda, Chino Hills, Banning
- [ ] New DMV counts each spring in `src/config/tesla-counts.ts`
- [ ] A living page of recent purchases, with sellers' permission

US searches a month, Ubersuggest, December 2026: "sell my tesla" 880, "sell tesla model y" 170, "sell tesla model 3" 170, "best place to sell tesla" 170, "can i sell my tesla back to tesla" 90, "tesla trade in value" 4,400, "how much is my tesla worth" 210. City searches such as "sell my car san bernardino" show 10 or fewer, so local pages win on being the best answer nearby, plus the Google Business Profile.

## Known limits

- One appointment per start time across all places. Two inspectors would need a calendar each
- Messages show when the page loads. There's no live chat or typing dot
- `npm audit` lists 4 moderate notices in drizzle-kit, a tool used only on developers' computers
- No Storybook yet
