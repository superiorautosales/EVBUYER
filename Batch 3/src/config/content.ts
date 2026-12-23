import type { ModelKey } from "@/lib/tesla";

export type Faq = { q: string; a: string };
export const faqs = {
  price: { q: "Is the first number I see a firm offer?", a: "No. If you see a range right after you send your car in, it's an estimate from what you told us. A buyer then reviews your car and sends one firm number, good for the days shown on it, as long as the car matches your answers." },
  counter: { q: "Can I ask for more?", a: "Yes. Open the offer in your account, choose Counter, and type your price. You can also name your price up front on the last step of the form. Our buyers either take it or come back with a new number." },
  fsd: { q: "Do you pay extra for Full Self-Driving?", a: "We look at FSD when it was bought outright and is still on the car. Tesla stopped selling it as a one-time purchase on February 14, 2026, so buyers can't add it that way anymore. A monthly subscription ends with your Tesla account and doesn't add value." },
  eap: { q: "Does Enhanced Autopilot count?", a: "Yes, we price it separately from basic Autopilot. Tesla no longer sells it, and it normally stays with the car. If you're not sure what you have, send a photo of the Software screen." },
  loan: { q: "Can I sell if I still owe money?", a: "Yes. We pay your lender and send you what's left. If you owe more than our offer, you'd pay the difference at signing. Keep making payments until your lender confirms the loan is closed." },
  lease: { q: "Can I sell a leased Tesla?", a: "Sometimes. Some leasing companies don't let a dealer buy the car. Ask yours, \"Can a licensed dealer buy out my lease, and what is the dealer payoff?\" Then choose \"I'm leasing\" on the form and we'll check it with you." },
  smog: { q: "Do I need a smog check?", a: "No. Electric cars don't need one in California." },
  damage: { q: "Will you buy a Tesla with damage or a salvage title?", a: "We'll look at it. Cars with a branded title, or that don't drive, are priced by a person, so you won't see an instant range." },
  bring: { q: "What do I bring to the inspection?", a: "A driver's license for everyone on the title, the title or registration, all key cards and fobs, and your loan details if you have a loan. Charge the car to at least 50% so we can drive it." },
  after: { q: "What do I do after I sell?", a: "Remove the car from your Tesla app the same day. Then file a Notice of Transfer and Release of Liability with the California DMV within 5 days. It's free and takes a few minutes online." },
  who: { q: "Who is buying my car?", a: "A licensed California dealer: Superior Auto Sales Inc or DZ Motors. The dealer's name is on the paperwork you sign." },
  oblige: { q: "Am I committed once I accept?", a: "Accepting lets you set up an inspection. Nothing is final until you sign the sale paperwork, so you can change your mind before that." },
} satisfies Record<string, Faq>;

type ModelPage = { short: string; lede: string; sections: { h: string; p: string[] }[]; check: string[]; faq: Faq[] };
export const modelPages: Record<ModelKey, ModelPage> = {
  "model-3": {
    short: "Version, battery type and self-driving package",
    lede: "The version on your Model 3 matters more than almost anything else on the form. Here's how to get it right, so your offer doesn't move later.",
    sections: [
      { h: "Which Model 3 do you have?", p: ["Look in the Tesla app under Specs & Warranty. It lists the version by name. If it only says Rear-Wheel Drive, choose Standard Range / RWD. Dual Motor means Long Range AWD, unless the car has the Performance package.", "The updated Model 3 arrived in the US for 2024. The quick way to tell is the turn signal: the 2024 cars moved it from a stalk to buttons on the steering wheel."] },
      { h: "Why the battery type comes up", p: ["Many rear-wheel-drive Model 3s sold from late 2021 use a different battery type, called LFP. On those cars the charging screen suggests charging to 100% regularly. On the others it suggests stopping sooner for daily use. Tell us which message you see in the notes, because it changes how a buyer reads your range number."] },
    ],
    check: ["Curb rash on all four wheels", "Range at 100%, if you know it", "The Software screen, for FSD or Enhanced Autopilot"],
    faq: [{ q: "Is a 2024 Model 3 always Computer 4?", a: "The updated 2024 car has Computer 4. Late 2023 cars are the older design. The Additional Vehicle Information screen settles it." }],
  },
  "model-y": {
    short: "Computer 3 or 4, five seats or seven",
    lede: "Two Model Ys from the same year can have different self-driving computers and a different number of seats. Both change what a buyer will pay.",
    sections: [
      { h: "Check the self-driving computer", p: ["The Model Y switched from Computer 3 to Computer 4 during 2023, without a new model name. The year on your registration won't tell you. Tap Controls, Software, then Additional Vehicle Information, and read the computer line."] },
      { h: "Five seats or seven", p: ["The small third row was an option, and some families shop only for it. Pick 7 on the form if you have it, and add a photo with the back row up.", "If your car is the redesigned Model Y that reached the US in 2025, with the light bar across the nose, pick the 2025 or newer year even if you ordered it in 2024."] },
    ],
    check: ["Third-row seats folded up, if you have them", "Tow hitch, if the car has one", "Computer 3 or Computer 4 on the Software screen"],
    faq: [{ q: "Does a tow hitch add value?", a: "It can. Check Tow hitch on the first step so the buyer sees it." }],
  },
  "model-s": {
    short: "Trunk badge, screen upgrades and free Supercharging",
    lede: "The Model S has been on sale since 2012, so the badge, the screen and the computer all vary. A few details get you a much closer number.",
    sections: [
      { h: "Read the badge", p: ["Older cars carry the battery size on the trunk: 60, 75, 85, 90 or 100. A P in front means Performance, and a D after it means dual motor. From 2019 on, Tesla used names such as Long Range, Performance and Plaid. Pick the closest match on the form and type the exact badge in the notes."] },
      { h: "Upgrades worth mentioning", p: ["Tell us if the center screen or its computer was replaced, because the original unit is a known weak spot on earlier cars. Mention a replaced battery or drive unit too, and keep the service invoice.", "Free Supercharging came with many early cars. On some it stays with the car and on others it ended with the first owner. If your app still shows it, check the box."] },
    ],
    check: ["The exact badge on the trunk", "Service invoices for the battery, drive unit or screen", "Whether the air suspension raises and lowers"],
    faq: [{ q: "Do you buy older cars with the Mobileye system?", a: "Yes. Choose Older / Mobileye for the computer. Those cars, from about 2014 to 2016, can't be upgraded to FSD, so we price them on battery, miles and condition." }],
  },
  "model-x": {
    short: "Falcon wing doors, seat count and ride",
    lede: "Doors, seats and suspension decide most Model X offers. Spend two minutes on each before you send photos.",
    sections: [
      { h: "Test the falcon wing doors", p: ["Open and close each rear door twice from the screen. Tell us if one stops halfway, squeaks or doesn't seal. A door that works every time saves you a deduction, so a short note such as \"both doors work, seals replaced in 2024\" helps."] },
      { h: "Seats and ride", p: ["Buyers search by seat count: five, six with captain's chairs, or seven. Pick yours on the form and photograph the second row.", "On a safe, empty road, accelerate firmly once. If you feel a shudder through the floor, mention it. It's a common wear item on this car and easier to price up front than at the inspection."] },
    ],
    check: ["Both falcon wing doors fully open", "The big windshield, for chips and cracks", "Second-row seats"],
    faq: [{ q: "Do you deduct for a windshield chip?", a: "A chip that isn't spreading is normal wear. Check Cracked glass only if there's a crack." }],
  },
  cybertruck: {
    short: "Purchase agreement, trim and accessories",
    lede: "Few Cybertrucks have been resold compared with other Teslas, so a person prices every detail. Here's what our buyers ask first.",
    sections: [
      { h: "Check your purchase agreement first", p: ["Some early Cybertruck agreements limited resale during the first year. Look for a section about reselling the vehicle. If yours has one, send us a photo of that page and we'll talk through your timing before you commit to anything."] },
      { h: "Which truck you have", p: ["Tell us whether it's the all-wheel-drive truck or the three-motor Cyberbeast, and whether it's a Foundation Series. Those early trucks were sold with extras such as home charging gear. List what you still have, because missing pieces change the price.", "Bare stainless and a wrapped truck are priced differently. If it's wrapped, say when it was done and whether the steel underneath is clean."] },
    ],
    check: ["Stainless panels in daylight, from both sides", "Tonneau cover opening and closing", "The accessories that came with it"],
    faq: [{ q: "Do you check for open recalls?", a: "Yes. You can check too, with your VIN, at nhtsa.gov/recalls. Getting recall work done before you sell is free." }],
  },
};
