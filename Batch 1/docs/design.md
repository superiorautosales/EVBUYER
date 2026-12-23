# Product and design decisions, v0.4

## Why

Big car-buying sites treat a Tesla like any other car. Most value questions on a Tesla are about software: FSD bought outright, Enhanced Autopilot, or a subscription that adds nothing. This site asks first, prices it, and lets the seller argue the number.

- **Goal:** a seller sends a complete car from a phone and gets a firm offer they can answer without a call.
- **Not in this version:** selling cars to the public, taking deposits, e-signing.
- **Failure would be:** a made-up price, a promise we can't keep, or anything that looks like it comes from Tesla.

## Approaches we compared

| Approach | Trade-off | Choice |
| --- | --- | --- |
| Lead form that emails staff | Live in a day, but no account, counter or tracking | No |
| Own site and desk, on its own database | More to build, and it owns the whole seller flow | **Yes** |
| Screens inside DealrKit | Reuses inventory, but DealrKit is white-label software for dealers, not a seller-facing brand | Later: send bought cars there |

## How offers work

1. An instant **range** shows only when staff have priced that exact car in the guide. No guide price, no number.
2. A **person** sends every firm offer. It stays open 7 days.
3. A counter has to beat our offer. Staff take it or send a new number.
4. Inspections are by appointment only. The seller gives a few days and a part of the day, and a buyer sets the time.
5. Dealer bids are private and help staff decide who buys.

FSD counts only when it was bought outright and never moved to another car.

## The look

- **Idea:** a Southern California freeway sign. The seller is taking the exit.
- **One look, always night (0.4.0):** the gray paper pages looked cheap, and the glowing freeway map was the part Michael liked. So the map became the site. Its real road lines glow behind every page with lights moving along them.
- **Colors:** night `#06110e`, panel `#0b1d18`, sign green `#00573f`, exit yellow `#ffc52e`, road amber `#ffb03a`, text `#eef4f0`.
- **Type:** Overpass, drawn from US highway lettering, for headings. Atkinson Hyperlegible for reading. Overpass Mono for VINs.
- **Photos:** real Teslas under free licenses, cut out and parked on the night scene, so ten photographers read as one set. Listed with credits in `src/lib/photo.ts`.
- **Motion has a job:** road lights set the place and show the exit, the scan shows what we check, the driving scenes explain each package, the phone shows a counter. The backdrop's moving lights are off on phones to save battery. Nothing fades in just to fade in.
- **Icons:** Tabler, on roadside service signs. One map in `src/components/icons.tsx`.

## Screens we learned from (Mobbin)

- [Turo, list your car](https://mobbin.com/screens/d5c30e51-ab57-43c0-af13-e4af9c6e050e): one question first, and where to find the VIN
- [Selfridges, resale](https://mobbin.com/screens/d9fac4fb-d2a6-41da-aa3a-65357f67dc3b): named steps, so people know what's coming
- [Depop, seller details](https://mobbin.com/screens/53bcb82d-bfca-4fa6-9f0f-d822886235f5): short fields with checks as you go
- [Walmart, service booking](https://mobbin.com/screens/212fa296-69b7-4ded-9419-3cee936acb54): one car, one step, one decision
- [Klook, bookings](https://mobbin.com/screens/a1d3b786-09de-4b85-9f9f-4df16395aa41): status and the next action on the same card

- [Zoox, feature hotspots](https://mobbin.com/sites/sections/b19088d0-02be-42d6-846e-ae75a755fbb2): points on a dark studio car with a short list beside them
- [Nike, hero](https://mobbin.com/screens/cf6a7a4e-6818-4fc7-9bd0-2c6854d1febb): one full-width photo carries the page
- [Navan, hero](https://mobbin.com/screens/f1fe7808-9abf-40b5-bc1d-0a815ae89200): product moments floating over a photo

## Sources for the FSD facts

- [Tesla: FSD subscriptions](https://www.tesla.com/en_au/support/full-self-driving-subscriptions): where to check the configuration
- [Not a Tesla App: HW3 or HW4](https://www.notateslaapp.com/news/2173/how-to-check-if-your-tesla-has-hardware-4-ai4-or-hardware-3)
- [Autopilot Review: packages in 2026](https://www.autopilotreview.com/tesla-autopilot-vs-enhanced-autopilot/)
