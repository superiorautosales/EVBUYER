import type { Faq } from "./content";
import { num, tally, zips, type Zip } from "./tesla-counts";

/**
 * One entry per local page. A page stays only if it says something no other page says: its own DMV numbers,
 * its own drive, its own two topics and its own questions. tests/pages.test.ts fails if two pages read alike.
 * Links inside text look like [words](/path).
 */
const dmv = {
  redlands: { name: "Redlands DMV", address: "1659 W Lugonia Avenue, Redlands 92374" },
  sb: { name: "San Bernardino DMV", address: "1310 N Waterman Avenue, San Bernardino 92404" },
  fontana: { name: "Fontana DMV", address: "8026 Hemlock Ave, Fontana 92336" },
  rancho: { name: "Rancho Cucamonga DMV", address: "8629 Hellman Avenue, Rancho Cucamonga 91730" },
  pomona: { name: "Pomona DMV", address: "1600 S Garey Avenue, Pomona 91766" },
  norco: { name: "Norco DMV", address: "3201 Horseless Carriage Drive, Norco 92860" },
  hemet: { name: "Hemet DMV", address: "1200 S State St, Hemet 92543" },
} as const;

export type Area = {
  name: string; meta: string; county: "San Bernardino" | "Riverside"; kind: "city" | "neighborhood" | "community"; region: RegionKey;
  zips: Zip[]; at: [number, number]; miles: number; mins: number; way: string; dmv: keyof typeof dmv; around: string; near: AreaKey[];
  lede: string; sections: { h: string; p: string[] }[]; faq: Faq[]; shared?: string;
};
export type RegionKey = "west" | "middle" | "east" | "south";
export const regions: Record<RegionKey, string> = { west: "West end", south: "Along the 15 and 60", middle: "San Bernardino area", east: "Redlands to the Pass" };
export type AreaKey = "redlands" | "yucaipa" | "san-bernardino" | "rialto" | "rancho-cucamonga" | "upland" | "alta-loma" | "ontario" | "montclair" | "eastvale" | "chino" | "norco" | "colton" | "fontana" | "cherry-valley" | "beaumont";

const n = (z: Zip) => num(zips[z].t), pct = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;
const fontanaZip = zips["92336"], preserve = zips["91708"];

export const areas: Record<AreaKey, Area> = {
  redlands: {
    name: "Redlands", meta: "Sell your Tesla in Redlands to a licensed dealer. How to check for FSD bought outright on an older car, local DMV numbers, and the drive to us.", county: "San Bernardino", kind: "city", region: "east", zips: ["92373", "92374"], at: [-117.1825, 34.0556], miles: 10, mins: 15, dmv: "redlands",
    way: "Take I-10 west to I-215 north.", around: "Mentone, Loma Linda and Highland", near: ["yucaipa", "san-bernardino", "colton"],
    lede: "Redlands has more older Teslas than most of its neighbors, and older cars are the ones most likely to have FSD that was bought outright. Check yours before you take a price from anyone.",
    sections: [
      { h: "Older Tesla? Look at the Software screen first", p: [`In 92373, the south side of town, ${pct(zips["92373"].early, zips["92373"].t)} of registered Teslas are 2017 to 2020 cars. In 92374 it's ${pct(zips["92374"].early, zips["92374"].t)}. Those years were sold with several self-driving packages, and many owners can't say which one they paid for.`, "Tap Controls, then Software, and read the line under the VIN. If it says Full Self-Driving Capability and you never paid monthly for it, say so on the form. Our [FSD check](/does-my-tesla-have-fsd) shows what each line means."] },
      { h: "If the car has had more than one owner", p: ["A used Tesla can change packages between owners. FSD may have moved to another car, or free Supercharging may have ended when the first owner sold. What counts is what the car shows today, so send a fresh photo of the screen instead of the old window sticker."] },
    ],
    faq: [{ q: "I live in Mentone or Loma Linda. Can I still sell to you?", a: "Yes. Use your own ZIP on the form. Both are a short drive from Redlands and close to our San Bernardino inspection spot." }, { q: "My Redlands Tesla still has its original touchscreen. Does that matter?", a: "On Model S and Model X cars from before 2018 or so, yes. Tell us if the screen or its computer was replaced, and keep the invoice." }],
  },
  yucaipa: {
    name: "Yucaipa", meta: "Sell your Tesla in Yucaipa. How to show its real range when you live up the hill, what tires tell a buyer, and where the inspection happens.", county: "San Bernardino", kind: "city", region: "east", zips: ["92399"], at: [-117.0431, 34.0336], miles: 19, mins: 28, dmv: "redlands",
    way: "Take I-10 west down through Redlands, then I-215 north.", around: "Calimesa and Oak Glen", near: ["redlands", "cherry-valley", "beaumont"],
    lede: "Hills make a healthy battery look tired. Here's how to show a buyer the real range of a Tesla that lives in Yucaipa.",
    sections: [
      { h: "Don't let the climb home lower your price", p: ["Yucaipa sits well above the valley floor, so the drive home uses more energy than the drive out. If you screenshot the range after that climb, the car looks worse than it is.", "Charge at home, let the car sit, and photograph the percent and the miles together. A buyer can then work out the full-charge range without the hill in it. For the fuller picture, see [how to check battery health](/tesla-battery-health)."] },
      { h: "Check the tires, too", p: ["Curvy uphill roads wear the outer edge of a tire before the middle. Turn the wheel all the way to one side and photograph the front tread. If you have a receipt for tires from the last year, add it. New tires are easy to give credit for when we can see them."] },
    ],
    faq: [{ q: "Will you come up to Yucaipa to inspect the car?", a: "Pick \"We come to you\" when you ask for an appointment and enter your address. We need a flat spot to check the wheels and underside, and about 50% charge for a short drive." }, { q: "Do I need to drive to the DMV in Redlands?", a: "Usually not. The release of liability is an online form. The Redlands office is the closest one if you need to replace a lost title in person." }],
  },
  "san-bernardino": {
    name: "San Bernardino", meta: "Sell your Tesla in San Bernardino, our home city. Book an inspection at Superior Auto Sales, or have us come to your home or work.", county: "San Bernardino", kind: "city", region: "middle", zips: ["92401", "92404", "92405", "92407", "92408", "92410", "92411"], at: [-117.2898, 34.1083], miles: 0, mins: 0, dmv: "sb",
    way: "You're already here.", around: "Highland and Muscoy", near: ["colton", "rialto", "redlands"],
    lede: "This is our home city. Superior Auto Sales, one of the two licensed dealers behind our offers, is here, so your inspection can be a trip across town.",
    sections: [
      { h: "Sell and finish in the same city", p: ["Ask for an appointment from your account and bring the car, everyone on the title, the key cards and your paperwork. Visits are by appointment only, so a buyer is there and ready for your car. If you drive in, plan your ride home before you hand over the keys."] },
      { h: `Half the city's Teslas are in one ZIP`, p: [`The north end, 92407, has ${n("92407")} of them. That includes the neighborhoods near Cal State San Bernardino and Verdemont. The rest are spread thin across six other ZIPs, so there may be only a few local cars like yours to compare against.`, "That's a reason to compare written offers instead of asking prices. An ad tells you what a seller hopes for. [What moves a Tesla's price](/what-is-my-tesla-worth) explains what buyers look at."] },
    ],
    faq: [{ q: "Can I walk in without an appointment?", a: "No, inspections are by appointment only. Send the car in, agree on a price, and tell us which days suit you. That way the buyer has your offer and your answers in hand." }, { q: "My car is parked at Cal State or at work. Can you look at it there?", a: "Yes, if the lot allows it and there's room to open every door. Choose \"We come to you\" and put the building or lot name in the address." }],
  },
  rialto: {
    name: "Rialto", meta: "Sell your Tesla in Rialto, even with a loan. How to handle owing more than it's worth, when waiting helps, and how close the inspection is.", county: "San Bernardino", kind: "city", region: "middle", zips: ["92376", "92377"], at: [-117.3703, 34.1064], miles: 5, mins: 9, dmv: "fontana",
    way: "Foothill Boulevard runs straight into San Bernardino, where it becomes 5th Street.", around: "Bloomington and Muscoy", near: ["fontana", "san-bernardino", "colton"],
    lede: `Rialto's Tesla count grew ${tally(["92376", "92377"]).up}% in a year, the fastest of any area we cover. Newer cars often mean bigger loans, so start with your payoff.`,
    sections: [
      { h: "Owe more than the car is worth?", p: ["It's common on a car that's a year or two old, because used prices can fall faster than a loan does. You can still sell. The difference is paid at signing.", "Here's the math. Say the offer is $29,000 and the payoff is $31,500. You'd bring $2,500, and the loan closes. Ask your lender for the 10-day payoff, not the balance in the app, because the payoff includes interest. Our [loan and lease guide](/sell-tesla-with-loan-or-lease) walks through it."] },
      { h: "When it makes sense to wait", p: ["If the gap is a few hundred dollars, two or three more payments may close it. If it's several thousand, waiting may not help, since the car keeps losing value too. Get an offer, compare it with your payoff, and decide with both numbers in front of you. The offer costs nothing."] },
    ],
    faq: [{ q: "Can I bring the difference as a personal check?", a: "Ask your buyer before the appointment. The dealer signing for the car decides which payments it takes, and a lender usually wants cleared funds." }, { q: "I'm in Bloomington. Which page is right for me?", a: "This one works. Bloomington sits between Rialto and Fontana, and everything here about loans and inspections applies." }],
  },
  "rancho-cucamonga": {
    name: "Rancho Cucamonga", meta: "Sell your Tesla in Rancho Cucamonga, the city with the most Teslas on our map. How to make yours stand out and compare written offers.", county: "San Bernardino", kind: "city", region: "west", zips: ["91701", "91730", "91737", "91739"], at: [-117.5931, 34.1064], miles: 22, mins: 29, dmv: "rancho",
    way: "Take SR-210 east to I-215 south.", around: "Etiwanda and Victoria Gardens", near: ["alta-loma", "upland", "fontana", "ontario"],
    lede: `More Teslas are registered in Rancho Cucamonga than in any other city on our map: ${num(tally(["91701", "91730", "91737", "91739"]).t)}. With that many alike, the details are what set your price apart.`,
    sections: [
      { h: "How to stand out when there are thousands like yours", p: ["Two white Model Ys with the same miles can be far apart in value. The difference is usually on the Software screen: the self-driving package and the computer. After that come wheels, seats, a tow hitch and the condition of the paint. Photos of all of these beat a long description.", "Fill in every option on the form, even the ones that seem small. Blank answers get priced as \"doesn't have it\"."] },
      { h: "Get offers in the same week", p: ["You have plenty of choices nearby, from chains to dealers to private buyers around Victoria Gardens. Get two or three written offers within a few days, since prices move. Then use the best one: attach it when you counter ours. We compare the options in [the best place to sell a Tesla](/best-place-to-sell-a-tesla)."] },
    ],
    faq: [{ q: "Which Rancho Cucamonga ZIP has the most Teslas?", a: `91739, on the Etiwanda side, with ${n("91739")}. Next is 91730, south of Foothill, with ${n("91730")}.` }, { q: "Can we meet at Victoria Gardens?", a: "A home or work address is better. We need space to open all the doors, check underneath and take a short drive, and a busy parking structure makes that hard." }],
  },
  "alta-loma": {
    name: "Alta Loma", meta: "Sell your Tesla in Alta Loma from your own driveway. What a home inspection covers, how to get ready, and which address to use.", county: "San Bernardino", kind: "neighborhood", region: "west", zips: ["91701", "91737"], at: [-117.6090, 34.1370], miles: 20, mins: 26, dmv: "rancho", shared: "Alta Loma is part of Rancho Cucamonga, so its two ZIPs are also counted on that page.",
    way: "Get on SR-210 east at Carnelian or Archibald, then take I-215 south.", around: "the foothill streets north of SR-210", near: ["rancho-cucamonga", "upland", "fontana"],
    lede: "Sell from your own driveway. Here's what a home inspection in Alta Loma looks like, and how to have the car ready when we pull up.",
    sections: [
      { h: "What we do in your driveway", p: ["Plan on under an hour. We walk around the car, measure the paint, open every door and the trunk, look at the tires and glass, and read the Software screen with you. Then we take a short drive.", "Many foothill driveways are steep. If yours is, park on the flattest part of the street in front. Shade helps too, because small dents hide in full sun. The [inspection page](/tesla-inspection) has the whole checklist."] },
      { h: "Have these on the kitchen table", p: ["All the key cards and fobs. The title or registration. A license for each person on the title. The charging cable that came with the car, if you're including it. If you have a home charger on the wall, it stays yours unless you list it on the form."] },
    ],
    faq: [{ q: "Should I write Alta Loma or Rancho Cucamonga?", a: "Alta Loma is a neighborhood in Rancho Cucamonga. Use whatever is printed on your registration, so the address on the sale papers matches the DMV record." }, { q: "Do I need to detail the car first?", a: "No. Rinse off the dust so we can see the paint, and take out your things. A full detail rarely changes our number." }],
  },
  upland: {
    name: "Upland", meta: "Sell your Tesla in Upland. Who has to sign when two names are on the title, which DMV is closest, and how far the inspection is.", county: "San Bernardino", kind: "city", region: "west", zips: ["91784", "91786"], at: [-117.6484, 34.0975], miles: 25, mins: 32, dmv: "rancho",
    way: "Take SR-210 east from Mountain Avenue, or I-10 east from Euclid.", around: "San Antonio Heights and Claremont", near: ["alta-loma", "montclair", "ontario", "rancho-cucamonga"],
    lede: "Two names on the title? One small word between them decides who has to be there when you sell. Check it before you book.",
    sections: [
      { h: "\"And\" or \"or\"?", p: ["Look at the registered owner line on your California title or registration. If the two names are joined by OR, either person can sign the car over. If they're joined by AND, both people have to sign. If you see a slash, or nothing at all, ask us before you book, because it can mean both.", "If the other person can't make it, the DMV has a [power of attorney form (REG 260)](https://www.dmv.ca.gov/portal/file/power-of-attorney-reg-260-pdf/) for vehicles. Tell us before the appointment so the dealer can confirm what it needs. The rest is in our [paperwork guide](/paperwork-to-sell-a-tesla)."] },
      { h: "North or south of Foothill, the car is what counts", p: [`Upland's two ZIPs look different on paper. 91784, to the north, has ${n("91784")} Teslas in about ${num(Math.round(zips["91784"].all / 1000) * 1000)} vehicles. 91786 has ${n("91786")} in about ${num(Math.round(zips["91786"].all / 1000) * 1000)}. We don't price by ZIP. Yours only tells us how far we'd drive to see the car.`] },
    ],
    faq: [{ q: "My ex is still on the title. Can I sell?", a: "If the names are joined by AND, their signature is required. If a court gave you the car, bring that paperwork and let us know early, because the DMV may want extra forms." }, { q: "Is there a DMV in Upland?", a: "The closest field office is in Rancho Cucamonga, on Hellman Avenue. Most sellers never need it, since the release of liability is online." }],
  },
  ontario: {
    name: "Ontario", meta: "Sell your Tesla in Ontario, including one your business owns. Who signs for an LLC, who gets paid, and how to sell more than one.", county: "San Bernardino", kind: "city", region: "west", zips: ["91761", "91762", "91764"], at: [-117.6509, 34.0633], miles: 24, mins: 32, dmv: "rancho",
    way: "Take I-10 east past Fontana, then I-215 north.", around: "Ontario Ranch and the airport area", near: ["montclair", "chino", "rancho-cucamonga", "eastvale"],
    lede: "Personal car, work car, or one registered to your company: each sells a little differently. If your Tesla belongs to a business in Ontario, start here.",
    sections: [
      { h: "Selling a Tesla your business owns", p: ["Check whose name is on the registration. If it's an LLC or corporation, the person who signs needs authority to sell for the company. Bring something that shows it, such as the operating agreement or a signed company resolution, along with your license.", "Ask your accountant about taxes first. If the business wrote the car off, selling it for more than its remaining value on the books can be taxable income. That's a question for your tax pro, not for a car buyer."] },
      { h: "Three freeways, one stop", p: ["Ontario touches I-10, SR-60 and I-15, which makes it one of the easier places for us to reach. If your company has more than one Tesla to sell, send each one in with its own VIN. Each car gets its own offer, and we can look at them on the same visit."] },
    ],
    faq: [{ q: "Who gets paid when a company sells the car?", a: "The registered owner. If the title says the LLC, payment is made out to the LLC, not to you." }, { q: "Which part of Ontario has the most Teslas?", a: `91761, which covers the south and east side, with ${n("91761")} registered. 91762 is next with ${n("91762")}.` }],
  },
  montclair: {
    name: "Montclair", meta: "Sell your Tesla in Montclair. Why a California trade-in won't lower your sales tax, how to time the sale, and what to compare.", county: "San Bernardino", kind: "city", region: "west", zips: ["91763"], at: [-117.6898, 34.0775], miles: 27, mins: 33, dmv: "pomona",
    way: "Take I-10 east from Central or Monte Vista to I-215 north.", around: "Claremont and Pomona", near: ["upland", "ontario", "chino"],
    lede: "Thinking of trading your Tesla in on the next car? In California, a trade-in doesn't lower your sales tax. That changes the math.",
    sections: [
      { h: "Why trade-in math is different in California", p: ["In many states you pay sales tax only on the difference between your trade-in and the new car. California taxes the full price of the car you buy. So the usual tax reason to trade in doesn't apply here.", "Say you're buying a $45,000 car and your Tesla is worth $25,000. You pay tax on $45,000 whether you trade it in or sell it to someone else. Pick whoever pays more for the Tesla. We go deeper in [trade-in or sell](/tesla-trade-in-value)."] },
      { h: "Timing it when you live on the county line", p: ["Montclair sits next to Los Angeles County, so you may be shopping in both. Get our number before you visit a showroom. You'll know what your Tesla brings on its own, and you can judge a trade-in offer without guessing."] },
    ],
    faq: [{ q: "I'm in Pomona or Claremont. Do you buy there?", a: "Yes, our service area includes Los Angeles County. The county you live in doesn't change the offer." }, { q: "Can you hold off picking up my car until my new one arrives?", a: `Offers show an end date, so tell us your delivery date in the notes. If it slips, ask for a fresh offer. We'd rather reprice than rush you.` }],
  },
  eastvale: {
    name: "Eastvale", meta: `Sell your Tesla in Eastvale, where one in ${tally(["92880"]).oneIn} vehicles is a Tesla. How to sell one of two and keep the other's app, charger and FSD in order.`, county: "Riverside", kind: "city", region: "south", zips: ["92880"], at: [-117.5642, 33.9525], miles: 27, mins: 36, dmv: "norco", shared: "ZIP 92880 also covers part of north Corona.",
    way: "Take I-15 north to I-10 east, then I-215 north.", around: "Jurupa Valley and north Corona", near: ["norco", "chino", "ontario"],
    lede: `In Eastvale's ZIP, one in ${tally(["92880"]).oneIn} vehicles is a Tesla. Plenty of homes have two. Here's how to sell one and keep the other running smoothly.`,
    sections: [
      { h: "Selling one of your two Teslas", p: ["Both cars probably share one Tesla account, so be careful which one you remove. After the sale, remove only the car you sold. The other keeps its settings and phone keys.", "An FSD subscription is tied to a car on your account. Cancel it on the one you're selling so you don't pay for a month you can't use. If FSD was bought outright on that car, leave it alone. It's part of [what makes the car worth more](/does-my-tesla-have-fsd)."] },
      { h: "What to keep at the house", p: ["Your wall charger still works for the second car, so keep it. The same goes for a spare mobile charger. Just tell us what comes with the car we're buying. Check both cars' glove boxes and key cards too, since they're easy to mix up. Photos are too, so check the VIN before you upload."] },
    ],
    faq: [{ q: "Which of my two Teslas should I sell?", a: "Send both in. You'll see an offer on each, with no obligation, and you can decide which one you'd miss less for the money." }, { q: "Is Eastvale outside your area because it's in Riverside County?", a: "No. We buy across Riverside County. Your paperwork goes through the same California DMV either way." }],
  },
  chino: {
    name: "Chino", meta: "Sell your Tesla in Chino. How to tell Computer 3 from Computer 4 on a 2021 to 2023 car, and how to prove the warranty you have left.", county: "San Bernardino", kind: "city", region: "south", zips: ["91708", "91710"], at: [-117.6889, 34.0122], miles: 31, mins: 39, dmv: "pomona",
    way: "Take SR-60 east to I-15 north, then I-10 east.", around: "Chino Hills and The Preserve", near: ["ontario", "eastvale", "montclair"],
    lede: "About half of Chino's Teslas are from 2021 to 2023, right when the self-driving computer changed. Find out which side of the switch yours is on.",
    sections: [
      { h: "A 2023 Tesla could have either computer", p: ["Tesla moved from Computer 3 to Computer 4 during 2023, on different dates for different models. The registration won't tell you, and neither will the badge. The car will: tap Controls, Software, then Additional Vehicle Information.", "Buyers ask because newer self-driving software is built for the newer computer first. If you have Computer 4, make sure the form says so."] },
      { h: "The Preserve has the highest share on our map", p: [`In 91708, which covers The Preserve and the south end of Chino, one in ${Math.round(preserve.all / preserve.t)} vehicles is a Tesla. That's the most of any ZIP we track. Cars there also skew newer: ${num(preserve.late)} of ${num(preserve.t)} are 2024 or later.`, "Newer cars are more likely to have warranty left, and that's worth proving. Photograph Specs & Warranty in the Tesla app so the buyer sees the dates and miles remaining."] },
    ],
    faq: [{ q: "Is Chino Hills covered too?", a: "Yes. It's the next city over, and we come to you there the same way." }, { q: "Does Computer 4 mean I have FSD?", a: "No. The computer is the hardware. FSD is a package you bought or subscribed to. A car can have Computer 4 and only basic features." }],
  },
  norco: {
    name: "Norco", meta: "Sell your Tesla or Cybertruck in Norco. What a tow hitch adds, how to handle gravel chips and dust, and where we can inspect it.", county: "Riverside", kind: "city", region: "south", zips: ["92860"], at: [-117.5487, 33.9311], miles: 29, mins: 37, dmv: "norco",
    way: "Take I-15 north to I-10 east, then I-215 north.", around: "Corona and Jurupa Valley", near: ["eastvale", "chino", "ontario"],
    lede: "Norco is Horsetown, and it's hard on a car in its own way: gravel, dust and trailers. Here's how to show a Tesla that works for a living, and still get a fair number.",
    sections: [
      { h: "Tow hitch, trailer and Cybertruck", p: ["A factory tow package helps on a Model Y, Model X or Cybertruck, so check that box on the form. Say what you towed and how often. If someone other than Tesla added the hitch, tell us who did the work and send a photo of the wiring.", "If you have a [Cybertruck](/sell-my-tesla/cybertruck), look for a resale clause in your purchase agreement before you do anything else."] },
      { h: "Gravel and dust, handled honestly", p: ["Loose rock chips the front bumper, the lower doors and the windshield. Photograph those spots up close. Small chips are normal wear. A crack in the glass isn't, so mark it.", "Rinse the wheel wells and the charge port area before the inspection. Dirt packed around a wheel can hide a leak, or make a good car look neglected."] },
    ],
    faq: [{ q: "Can you inspect the car on my property if it's dirt?", a: "Yes, as long as there's a firm, level patch to stand on. We'll do the test drive on paved streets." }, { q: "Does towing a horse trailer void the warranty?", a: "Towing within the limits in your owner's manual with the approved setup is what the car was built for. Going over the limit is a different story, so be upfront about it." }],
  },
  colton: {
    name: "Colton", meta: "Sell your Tesla in Colton, running or not. What to do with one that won't drive, whether to fix it first, and who pays for the tow.", county: "San Bernardino", kind: "city", region: "middle", zips: ["92324"], at: [-117.3137, 34.0739], miles: 3, mins: 6, dmv: "sb",
    way: "Take La Cadena Drive or I-215 north.", around: "Grand Terrace and Reche Canyon", near: ["san-bernardino", "rialto", "redlands"],
    lede: "Colton is the closest neighbor to our San Bernardino inspection spot. That short trip matters most when a Tesla won't drive.",
    sections: [
      { h: "If your Tesla doesn't run", p: ["Tell us on the form. Don't try to push or tow it on its own wheels, because that can damage the motors. Teslas ride on a flatbed.", "Send photos of any warning on the screen, and say how long it's been parked. A flat 12-volt or low-voltage battery can make a healthy car look dead, and that's a small fix. A main battery fault is a big one. A person prices these cars, so you won't get an instant range. Read [selling a damaged Tesla](/sell-damaged-tesla) first."] },
      { h: "Fix it or sell it as it is?", p: ["Get the repair estimate before you decide, and send it to us. Cosmetic work often costs you more than it adds to the price. A warning light or a safety problem is different. If the repair is covered by Tesla's warranty, get it done first, since it costs you nothing."] },
    ],
    faq: [{ q: "Who pays to move a car that can't drive?", a: "It depends on the car and where it's parked. We put any towing cost in writing before you accept, so it's never a surprise at signing." }, { q: "Is it worth fixing a cracked windshield first?", a: "Rarely. Mark it on the form and we'll price the car with it. If your insurance covers glass with no deductible, go ahead and fix it." }],
  },
  fontana: {
    name: "Fontana", meta: "Sell your high-mile Tesla in Fontana. Where the battery warranty ends for each model, which records help, and how close we are.", county: "San Bernardino", kind: "city", region: "middle", zips: ["92335", "92336", "92337"], at: [-117.4350, 34.0922], miles: 9, mins: 16, dmv: "fontana",
    way: "Take I-10 or SR-210 east to I-215.", around: "Bloomington and Lytle Creek", near: ["rialto", "rancho-cucamonga", "san-bernardino"],
    lede: "Long commutes put real miles on a Fontana Tesla. High miles don't rule a car out, but the warranty line matters. Know where yours sits.",
    sections: [
      { h: "Know your warranty miles before you sell", p: ["Tesla covers the battery and drive unit for 8 years, with a mileage limit that depends on the model: 100,000 miles on rear-wheel-drive Model 3 and Model Y, 120,000 on most Long Range and Performance versions, and 150,000 on newer Model S, Model X and Cybertruck. The coverage stays with the car.", "If you drive 25,000 miles a year and you're close to a limit, selling before you cross it can help. Your exact terms are in the Tesla app under Specs & Warranty. See [battery health](/tesla-battery-health) for what else to check."] },
      { h: "North Fontana is Tesla country", p: [`92336 has ${num(fontanaZip.t)} registered Teslas, more than any other ZIP on our map. South of the 210, 92335 has ${n("92335")} among nearly ${num(Math.ceil(zips["92335"].all / 1000) * 1000)} vehicles.`, "Freeway miles are easier on a car than city miles. If most of yours are on the 15, the 10 or the 210, say so in the notes, and include service records if you have them."] },
    ],
    faq: [{ q: "Is 100,000 miles too many?", a: "No. We price Teslas well past that. Expect more questions about the battery, tires and suspension, and send any service invoices." }, { q: "I drove for Uber or delivery. Should I say so?", a: "Yes. It explains the miles and the wear inside, and it's better than having it come up at the inspection." }],
  },
  "cherry-valley": {
    name: "Cherry Valley", meta: "Sell a Tesla in Cherry Valley for a parent or an estate. The DMV forms you need, who signs, and how we inspect at the house.", county: "Riverside", kind: "community", region: "east", zips: ["92223"], at: [-116.9770, 33.9800], miles: 24, mins: 34, dmv: "redlands", shared: "Cherry Valley and Beaumont share ZIP 92223, and the DMV doesn't split them.",
    way: "Take Cherry Valley Boulevard to I-10 west, then I-215 north.", around: "Oak Glen and Calimesa", near: ["beaumont", "yucaipa", "redlands"],
    lede: "Selling a Cherry Valley Tesla for a parent, or one that belonged to someone who died? It takes a few extra papers. Here's which ones, so you make one trip instead of three.",
    sections: [
      { h: "Selling for a parent who can't be there", p: ["Your parent can sign the DMV's [power of attorney for vehicles (REG 260)](https://www.dmv.ca.gov/portal/file/power-of-attorney-reg-260-pdf/), which lets you sign the title papers for that one car. The mileage statement may still need the owner's own signature, so send us a copy first and we'll tell you what's left to sign.", "You'll need their Tesla login, or their phone, to remove the car from the app at the end. Sort that out early. It's what holds people up."] },
      { h: "Selling a car from an estate", p: ["If there's no probate, California has a form called [Affidavit for Transfer Without Probate (REG 5)](https://www.dmv.ca.gov/portal/file/affidavit-for-transfer-without-probate-california-titled-vehicle-or-vessels-only-reg-5-pdf/). It can be used once 40 days have passed since the death, if the estate is under the value limit printed on the form. You'll need a copy of the death certificate. If the estate is in probate, the executor signs instead.", "There's no rush on our side. We can look at the car now and sign when the papers are ready."] },
    ],
    faq: [{ q: "The car has been sitting in a garage for months. Is that a problem?", a: "Plug it in first. A Tesla slowly loses charge while parked. Once it's above 50%, check the tires for flat spots and send photos." }, { q: "Will you come to a house on a private or unpaved road?", a: "Yes. Put gate codes and directions in the notes, and we'll call before we turn in." }],
  },
  beaumont: {
    name: "Beaumont", meta: "Sell your Tesla in Beaumont. How to check for wind and sand wear on glass and paint, what counts as normal, and where to meet us.", county: "Riverside", kind: "city", region: "east", zips: ["92223"], at: [-116.9770, 33.9294], miles: 26, mins: 32, dmv: "redlands", shared: "Beaumont and Cherry Valley share ZIP 92223, and the DMV doesn't split them.",
    way: "Take I-10 west through Redlands, then I-215 north.", around: "Banning and Calimesa", near: ["cherry-valley", "yucaipa", "redlands"],
    lede: "Wind through the Pass carries sand, and sand finds paint and glass. Learn what counts as normal wear on a Beaumont car, and what a buyer will ask about.",
    sections: [
      { h: "Check the glass at night", p: ["Sand leaves tiny pits in a windshield that you can't see at noon. Park facing a streetlight after dark. If the light turns into a starburst, the glass is pitted. It's wear, not damage, so don't mark it as cracked. Mention it in the notes and send one photo.", "Do the same with the front bumper and the hood edge in daylight. If the car has paint film, say when it was installed. Film that took the hits for a few years did its job."] },
      { h: "Where the 10, the 60 and the 79 meet", p: ["Beaumont is a crossroads, and that helps you. You can bring the car down the hill to San Bernardino, or have us come up. If you commute west on the 10 or the 60, book the inspection near work and save yourself a trip."] },
    ],
    faq: [{ q: "Can I sell to you if I live in Banning?", a: "Yes. It's the next town east on I-10 and in our Riverside County service area." }, { q: "Which DMV is closest to Beaumont?", a: "Redlands and Hemet are both options, depending on which way you're headed. You probably won't need either one, because the release of liability can be filed online." }],
  },
};
export const areaKeys = Object.keys(areas) as AreaKey[];
export const dmvOffices = dmv;
export const areaPath = (k: AreaKey) => `/locations/${k}`;
/** Short line for menus, cards and search results. */
export function areaFacts(k: AreaKey) { const a = areas[k]; return { ...tally(a.zips), list: a.zips.join(", ") }; }
