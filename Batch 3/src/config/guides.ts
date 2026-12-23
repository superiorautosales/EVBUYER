import type { PhotoKey } from "@/lib/photo";
import type { Faq } from "./content";
import { faqs } from "./content";

export type GuideKey = "what-is-my-tesla-worth" | "tesla-trade-in-value" | "sell-damaged-tesla" | "tesla-battery-health" | "tesla-inspection" | "paperwork-to-sell-a-tesla";
type Block = { h: string; p?: string[]; steps?: string[]; list?: string[] };
export type Guide = { menu: string; short: string; title: string; h1: string; description: string; lede: string; photo: PhotoKey; pos?: string; blocks: Block[]; side: { h: string; items: string[] }; faq: Faq[]; next: string[]; cta: string };

/** Pages at the top level of the site. Links inside text look like [words](/path). */
export const guides: Record<GuideKey, Guide> = {
  "what-is-my-tesla-worth": {
    menu: "What it's worth", short: "Seven things that move the price", title: "What is my Tesla worth?", h1: "What is my Tesla worth?", photo: "hero", pos: "object-[78%_55%]",
    description: "The seven things buyers check to price a used Tesla, in order, and how to get a number that won't change at the inspection.",
    lede: "Online calculators know your year and miles. They usually don't know your self-driving package, your computer or your battery. A buyer checks all of it.",
    blocks: [
      { h: "What moves the price, in order", steps: ["**Model, version and year.** Long Range, Performance and rear-wheel drive are different cars to a buyer.", "**Miles.** Both the total and how it compares with other cars from that year.", "**Self-driving.** FSD bought outright counts. A monthly subscription doesn't. [Check yours](/does-my-tesla-have-fsd).", "**Self-driving computer.** Computer 4 is worth more than Computer 3 to most buyers.", "**History.** An accident, a salvage title or a repair on record.", "**Battery and warranty.** How much range is left, and how many years and miles of coverage. See [battery health](/tesla-battery-health).", "**Wear.** Wheels, tires, paint, glass and seats."] },
      { h: "Why two sites give you two numbers", p: ["One may show what a dealer would pay. Another may show what a dealer would ask. Those can be thousands of dollars apart on the same car, because the dealer still has to inspect it, fix it, advertise it and stand behind it.", "When you compare, make sure both numbers are for selling, both are in writing, and both know which self-driving package you have."] },
      { h: "Estimate or offer?", p: ["An estimate is a range. It's a guide based on what you typed. An offer is one number with an end date, and it comes from a person who looked at your photos. Plan around the offer."] },
    ],
    side: { h: "Get a number that sticks", items: ["Photograph the Software screen", "List every option, even small ones", "Say what's wrong before we find it", "Send the miles from today, not last month"] },
    faq: [{ q: "Does the color change what my Tesla is worth?", a: "A little. A common color sells faster, and a rare one can go either way. Condition matters much more." }, { q: "Do new Tesla price cuts affect my car?", a: "Yes. When a new one gets cheaper, used ones usually follow. That's why offers have an end date." }, faqs.price],
    next: ["/tesla-trade-in-value", "/does-my-tesla-have-fsd", "/best-place-to-sell-a-tesla"], cta: "Get your real number",
  },
  "tesla-trade-in-value": {
    menu: "Trade in or sell", short: "Why California is different", title: "Tesla trade-in value vs selling in CA", h1: "Tesla trade-in value: should you trade in or sell?", photo: "rear",
    description: "In California a trade-in doesn't lower your sales tax, so the best Tesla trade-in value is simply the highest offer. Here's how to compare.",
    lede: "In California, trading in doesn't lower the sales tax on your next car. So the question gets simple: who pays more for the Tesla?",
    blocks: [
      { h: "The tax rule that changes the answer", p: ["Many states tax only the difference between your new car and your trade-in. California taxes the whole price of the new car. [State tax rules](https://cdtfa.ca.gov/lawguides/vol2/suta/140-0100.html) count the trade-in allowance as part of what you paid.", "Example: the new car is $45,000 and your Tesla is worth $25,000. You pay tax on $45,000 either way. An outside offer of $25,500 beats a $25,000 trade-in by the full $500."] },
      { h: "When a trade-in still makes sense", list: ["You want one appointment and one set of papers.", "You owe more than the car is worth and want to talk to the dealer about the balance.", "The gap between the trade-in and the best offer is small enough that your time is worth more."] },
      { h: "How to compare the two", steps: ["Get the trade-in number by itself, before you talk about the new car's price or monthly payment.", "Get a written offer from a buyer who isn't selling you anything.", "Ask both what could lower the number at drop-off.", "Check the dates. Your offer has to last until the new car is ready."] },
      { h: "Watch where the money moves", p: ["A dealer can raise your trade-in and take it back in the price of the new car, the loan rate or the add-ons. Compare the total you pay, not only the trade-in line."] },
    ],
    side: { h: "Ask the dealer", items: ["What would you pay if I weren't buying a car?", "Did you count my FSD package?", "How many days is this good for?", "What date will you pay off my loan?"] },
    faq: [{ q: "Is Tesla's trade-in offer negotiable?", a: "It's usually shown as a set number. You can still turn it down and bring an outside offer to compare." }, { q: "Can I sell to you and buy my next car somewhere else?", a: "Yes. We only need your current car. Line up the dates so you aren't stuck without a ride." }, faqs.loan],
    next: ["/what-is-my-tesla-worth", "/best-place-to-sell-a-tesla", "/sell-tesla-with-loan-or-lease"], cta: "Get the number to beat",
  },
  "sell-damaged-tesla": {
    menu: "Damaged or not running", short: "Accident, salvage, warning lights", title: "Sell a damaged or salvage Tesla in SoCal", h1: "Sell a damaged Tesla", photo: "damage",
    description: "How to sell a Tesla with accident damage, a salvage title, a battery warning or one that won't drive, and whether to fix it first.",
    lede: "Accident, salvage title, battery warning, or it won't move at all. A person looks at each one. Tell us everything up front, and the number we give you has a better chance of staying put.",
    blocks: [
      { h: "Fix it first, or sell it as it is?", p: ["Get one repair estimate, then compare. If a $1,500 repair would raise the offer by $1,000, skip it. Dents, curb rash and scuffs usually fall in that group.", "Do get anything that's free done first: open recalls, and any repair Tesla covers under warranty."] },
      { h: "What to send us", steps: ["Photos of the damage from a few steps back, then close up.", "The repair estimate or insurance paperwork, if there is any.", "A photo of every warning on the screen.", "Whether the airbags went off, and whether the car was in water.", "Where the car is now, and whether it rolls."] },
      { h: "If your insurance company totaled it", p: ["Before you agree to a settlement, ask whether you're keeping the car. If the insurer pays you for a total loss and takes it, you don't have it to sell. If you keep it, the title will usually be branded as salvage. We can look at a salvage car, but the brand stays with it for good and lowers what buyers pay."] },
      { h: "Keep it safe while it's parked", p: ["If the battery area took a hit or got flooded, park outside, away from the house and other cars, and don't charge it. If you see smoke, hear popping or hissing, or smell something sharp, get away from the car and call 911. A damaged battery can catch fire hours or days later."] },
    ],
    side: { h: "Tell us if it has", items: ["A salvage or rebuilt title", "Deployed airbags", "A battery or drive unit warning", "Flood or water damage", "Damage under the car"] },
    faq: [faqs.damage, { q: "Do I have to tell you about an old accident?", a: "Yes. The form asks, and we check the history. Telling us first means the offer already includes it." }, { q: "Can I sell a Tesla that won't turn on?", a: "Often, yes. Choose \"Doesn't drive\" on the form. The cause may be a small battery that runs the electronics, so mention what happened right before it quit." }],
    next: ["/tesla-inspection", "/tesla-battery-health", "/what-is-my-tesla-worth"], cta: "Tell us what happened to it",
  },
  "tesla-battery-health": {
    menu: "Battery health", short: "Check it and prove it", title: "How to check Tesla battery health before you sell", h1: "Check your Tesla's battery health before you sell", photo: "charge", pos: "object-[60%_45%]",
    description: "Where to find Tesla battery health on the screen, when to run the full test, what the warranty covers, and what to photograph for a buyer.",
    lede: "Every buyer wonders about the battery. Show them in two photos and the question is settled.",
    blocks: [
      { h: "The quick check", steps: ["On the touchscreen, tap **Controls**, then **Service**, then **Battery Health**. Not every car has it.", "If yours does, photograph the result with the miles visible.", "If it doesn't, charge the car, switch the battery reading from percent to miles, and photograph that."] },
      { h: "The full test, and when to skip it", p: ["Some cars also have a Battery Health Test. It has to be plugged in to a home-style (AC) charger, start with less than 20% charge, and can take up to 24 hours. The car runs the battery almost to empty during the test, and you can't use it.", "Tesla suggests the test only if you have a concern. You don't need it to get an offer from us. If you've already run it, send the result. Steps for each model are in [Tesla's owner's manual](https://www.tesla.com/ownersmanual/models/en_us/GUID-B9807218-7291-4F68-9AFF-7C525CF498F3.html)."] },
      { h: "What the battery warranty covers", p: ["Tesla covers the battery and drive unit for 8 years, up to a mileage limit: 100,000 miles on rear-wheel-drive Model 3 and Model Y, 120,000 on most Long Range and Performance versions, and 150,000 on newer Model S, Model X and Cybertruck. Those come with a promise to keep at least 70% of the battery's capacity. Older Model S and Model X cars have different terms.", "Coverage goes to the next owner, so time and miles left on it help your price. Look in the Tesla app under Specs & Warranty for your exact dates."] },
      { h: "Some loss is normal", p: ["A battery loses range fastest in the first couple of years, then slows down. Cold weather, hills and a bad guess by the car can all make the number look low for a day. Take the photo after a normal charge on a normal day."] },
    ],
    side: { h: "Photograph these", items: ["Battery Health screen, if you have it", "Range and percent together", "Specs & Warranty in the app", "Any battery warning, even an old one"] },
    faq: [{ q: "How much battery loss is too much?", a: "There's no single cutoff. We compare your range with other cars of the same version and miles. Below 70% inside the warranty period, talk to Tesla before you sell." }, { q: "Should I charge to 100% before the inspection?", a: "No need. Anything above 50% is fine for the drive." }, { q: "My battery was replaced. Is that good or bad?", a: "Usually good. Send the invoice so we can see the date, and whether the part was new or refurbished." }],
    next: ["/what-is-my-tesla-worth", "/tesla-inspection", "/does-my-tesla-have-fsd"], cta: "Battery checked? Get your number",
  },
  "tesla-inspection": {
    menu: "The inspection", short: "What we check and how to prepare", title: "Tesla inspection: what we check before we buy", h1: "What happens at the inspection", photo: "inspect", pos: "object-[70%_40%]",
    description: "The full checklist we use when we inspect a Tesla, how to get your car ready, and what happens if we find something different.",
    lede: "One visit, no lift, no mystery. This is the list our buyer works from, so you can check your own car first.",
    blocks: [
      { h: "What we look at", list: ["**Screen:** self-driving package, computer, warnings and miles.", "**Paint and panels:** repaint, dents, gaps that don't match.", "**Wheels and tires:** curb rash, tread, uneven wear.", "**Glass:** chips, cracks, the roof.", "**Doors and trunk:** handles, seals, falcon wing doors on a Model X.", "**Inside:** seats, screen, cameras, climate, every seat belt.", "**Underneath:** scrapes near the battery, leaks.", "**The drive:** noises, brakes, steering, how it speeds up."] },
      { h: "Get the car ready", steps: ["Charge it past 50%.", "Rinse off the dirt. Skip the detail.", "Take out your things, and the USB drive in the glove box.", "Bring every key card and fob.", "Keep it signed in to your Tesla account until the sale is signed."] },
      { h: "If we find something different", p: ["We show you, on the car. Then we tell you how it changes the price, if it does. You can accept the new number, counter it, or drive home. Small wear that's normal for the miles doesn't start that conversation."] },
      { h: "Where it happens", p: ["Bring the car to Superior Auto Sales in San Bernardino, or pick \"We come to you\" and use your home or work address. Either way you choose the time from your account. Driving distance from your city is on your [local page](/locations)."] },
    ],
    side: { h: "Bring with you", items: ["License for each person on the title", "Title or registration", "All key cards and fobs", "Loan payoff letter, if you have a loan", "Charging cable, if it's included"] },
    faq: [{ q: "How long does the inspection take?", a: "Plan on under an hour for the car. Signing takes a little longer if there's a loan." }, { q: "Can I ride along on the test drive?", a: "Yes, please do. You can also drive while the buyer rides, if you'd rather." }, faqs.bring],
    next: ["/paperwork-to-sell-a-tesla", "/how-it-works", "/locations"], cta: "Ready to have it looked at?",
  },
  "paperwork-to-sell-a-tesla": {
    menu: "Paperwork", short: "Title, DMV forms, your Tesla app", title: "Paperwork to sell a Tesla in California", h1: "The paperwork to sell a Tesla in California", photo: "model-3",
    description: "The title, DMV forms, loan papers and Tesla account steps for selling a Tesla to a dealer in California, plus what to do if the title is lost.",
    lede: "Selling to a licensed dealer means the dealer handles most of the forms. Here's your part, and what to do if something's missing.",
    blocks: [
      { h: "What you bring", list: ["**The title**, if you have it. No title because of a loan? Bring the payoff letter.", "**Your registration.**", "**A driver's license** for each person who has to sign.", "**Loan details:** lender, account number and 10-day payoff."] },
      { h: "If the title is lost", p: ["California has a form for that: [Application for Replacement or Transfer of Title (REG 227)](https://www.dmv.ca.gov/portal/file/reg-227-pdf). It can replace the title and transfer the car in one step. If a lender is still listed on the title, the lender's part has to be notarized. If the car is two model years old or newer and has a lender, the lender has to order the new title.", "Tell us early. A missing title is fixable, but it can add days."] },
      { h: "If someone else has to sign", p: ["Two owners joined by AND both sign. Joined by OR, one is enough. There's more about that on our [Upland page](/locations/upland). Selling for a parent or an estate has its own forms, which we cover on our [Cherry Valley page](/locations/cherry-valley)."] },
      { h: "Right after you sign", steps: ["Remove the car from your Tesla app. Cancel any subscription on it.", "File the [release of liability](https://www.dmv.ca.gov/portal/vehicle-registration/titles/title-transfers-and-changes/notice-of-transfer-and-release-of-liability/) with the DMV. You have 5 days, it's free, and it's online.", "Call your insurance company, after the release is filed.", "Take your toll transponder off the windshield.", "Keep a copy of everything you signed."] },
      { h: "What you can skip", p: ["You don't need a smog check for an electric car. You don't need a bill of sale from an office store. The dealer has the forms."] },
    ],
    side: { h: "Fix these first", items: ["A name on the title that doesn't match your license", "An old lender still listed after the loan was paid", "Registration that's past due", "A title from another state"] },
    faq: [{ q: "My loan is paid off, but the lender is still on the title. What now?", a: "Ask the lender for a lien release. Some send the title to you by mail, and others release it to the DMV electronically. Bring whatever they send." }, { q: "Do I keep my license plates?", a: "Regular plates usually stay with the car. Personalized plates belong to you, so tell us if you have them and want to keep them." }, faqs.after],
    next: ["/sell-tesla-with-loan-or-lease", "/tesla-inspection", "/how-it-works"], cta: "Papers in hand? Get your offer",
  },
};
export const guideKeys = Object.keys(guides) as GuideKey[];
