/** A pretend server for the preview. It keeps everything in memory and sends nothing. */
import { dayParts, places, site, type DayPart, type Dealer, type Place } from "@/config/site";
import { canMove, plans, type Plan, type Slot, type Status } from "@/lib/deal";
import { carForm, contactForm, type CarForm } from "@/lib/form";
import { estimate, type Rules } from "@/lib/price";
import { models, type ModelKey } from "@/lib/tesla";
import { clock, dayLabel, local, longDate, nextDays, usd } from "@/lib/when";
import type { DeskRow, DeskView, inboxList, SellerView } from "@/server/cars";
import { go } from "./next";

type Row = Omit<DeskView, "price"> & { car: DeskView["car"] };
const uid = () => crypto.randomUUID();
export const me = { email: "you@example.com" };
export let guide = [
  { id: uid(), model: "model-3" as ModelKey, year: 2022, trim: "Long Range AWD", base: 22000, atMiles: 45000, perMile: 0.1 },
  { id: uid(), model: "model-3" as ModelKey, year: 2019, trim: "Standard Range / RWD", base: 14000, atMiles: 60000, perMile: 0.08 },
  { id: uid(), model: "model-y" as ModelKey, year: 2022, trim: "Long Range AWD", base: 25500, atMiles: 45000, perMile: 0.11 },
];
export const rules: Rules = { fsd_owned: 3000, eap: 1200, hw4: 800, hw3_fsd: -800, wear_great: 400, wear_fair: -1200, wear_rough: -3000, accident: -2000, battery: -4000, glass: -900, screen: -1200, tires: -800, keys: -200, tow: 300, charger: 150 };
const priceOf = (f: Omit<CarForm, "contact">) => estimate(f, guide.find((g) => g.model === f.car.model && g.year === f.car.year && g.trim === f.car.trim) ?? null, rules);
export const rows: Row[] = [];
const ago = (h: number) => new Date(Date.now() - h * 36e5);
function add(input: CarForm, h = 0): Row {
  const { contact, ...form } = input, p = priceOf(form), title = `${form.car.year} ${models[form.car.model].name}`;
  const r: Row = { car: { id: uid(), ref: Math.random().toString(36).slice(2, 8).toUpperCase(), ...contact, form, vin: form.car.vin, zip: form.ownership.zip, model: form.car.model, year: form.car.year, trim: form.car.trim, miles: form.car.miles, low: p.ok ? p.low : null, high: p.ok ? p.high : null, status: "submitted", plan: "undecided", buyer: null, boughtFor: null, createdAt: ago(h), updatedAt: ago(h), title }, offers: [], bids: [], visit: null, asked: null, messages: [], files: [], history: [] };
  rows.unshift(r); log(r, contact.name, contact.asking ? `Sent the car in and asked for ${usd(contact.asking)}` : "Sent the car in", true, h); return r;
}
const log = (r: Row, who: string, text: string, forSeller = false, h = 0) => r.history.unshift({ id: uid(), carId: r.car.id, who, text, forSeller, createdAt: ago(h) });
class Oops extends Error {}
const get = (id: string) => { const r = rows.find((x) => x.car.id === id); if (!r) throw new Oops("We couldn't find that car."); return r; };
const move = (r: Row, to: Status) => { if (!canMove(r.car.status, to)) throw new Oops("This car has moved on. Refresh to see where it is."); r.car = { ...r.car, status: to, updatedAt: new Date() }; };
const openOf = (r: Row) => r.offers.find((o) => o.status === "open");
function offer(r: Row, by: "desk" | "seller", amount: number, note: string, h = 0) { r.offers = [{ id: uid(), carId: r.car.id, by, amount, note, status: "open", expiresAt: by === "desk" ? new Date(Date.now() + site.offerDays * 864e5) : null, createdAt: ago(h) }, ...r.offers]; }
const settle = (r: Row, status: "accepted" | "countered" | "declined" | "replaced") => { r.offers = r.offers.map((o) => (o.status === "open" ? { ...o, status } : o)); };

const base = (o: { car: Partial<CarForm["car"]>; driving: CarForm["driving"]; name: string; email: string; asking: number | null; condition?: Partial<CarForm["condition"]>; ownership?: Partial<CarForm["ownership"]> }): CarForm => ({
  car: { vin: "", model: "model-3", year: 2022, trim: "Long Range AWD", miles: 38000, paint: "White", seats: "5", extras: [], ...o.car }, driving: o.driving,
  condition: { wear: "good", issues: [], range: null, notes: "", ...o.condition }, ownership: { ownership: "owned", lender: "", payoff: null, zip: "91730", timing: "now", ...o.ownership },
  contact: { asking: o.asking, name: o.name, email: o.email, phone: "", textsOk: false },
});
const who = "desk@example.com";
const write = (r: Row, by: "desk" | "seller", text: string, h = 0) => { r.messages = [...r.messages, { id: uid(), carId: r.car.id, by, who: by === "desk" ? who : r.car.name, text, createdAt: ago(h) }]; r.car = { ...r.car, updatedAt: ago(h) }; };
const trip = (r: Row, place: Place, address: string, o: { startsAt: Date } | { days: string[]; part: DayPart }) => ({ id: uid(), carId: r.car.id, place, address: places[place].needsAddress ? address : "", days: [], part: "any" as DayPart, createdAt: new Date(), ...o });
export let inbox: Awaited<ReturnType<typeof inboxList>> = [{ id: uid(), name: "Sample visitor", email: "visitor@example.com", phone: "", text: "Do you buy a Model Y that was used for rideshare? It has 118,000 miles.", doneAt: null, createdAt: ago(4) }];
{
  const a = add(base({ car: { model: "model-s", year: 2018, trim: "Long Range / 85 / 90 / 100", miles: 71000, paint: "Blue" }, driving: { pkg: "eap", computer: "hw2", fsdMoved: null }, name: "Sample seller A", email: "a@example.com", asking: 24000 }), 70);
  offer(a, "desk", 21500, "", 40); move(a, "offered"); settle(a, "accepted"); move(a, "accepted"); const soon = nextDays(new Date());
  a.asked = { ...trip(a, "superior", "", { days: [soon[1], soon[3], soon[4]], part: "morning" }), startsAt: null, status: "asked" }; log(a, "Sample seller A", "Asked for an appointment", true, 20); write(a, "seller", "I can also do a lunch hour if mornings are full.", 6);
  const b = add(base({ car: { model: "model-y", trim: "Long Range AWD", miles: 41000, extras: ["tow"] }, driving: { pkg: "fsd_owned", computer: "hw3", fsdMoved: "no" }, name: "Sample seller B", email: "b@example.com", asking: 30500 }), 30);
  offer(b, "desk", 27800, "", 22); move(b, "offered"); settle(b, "countered"); offer(b, "seller", 29200, "New tires last month.", 3); move(b, "countered"); log(b, who, `Offered ${usd(27800)}`, false, 22); log(b, "Sample seller B", `Countered at ${usd(29200)}`, true, 3);
  add(base({ car: { model: "model-x", year: 2020, trim: "Long Range / 90D / 100D", seats: "6", miles: 66000 }, driving: { pkg: "unsure", computer: "unsure", fsdMoved: null }, name: "Sample seller C", email: "c@example.com", asking: null, ownership: { ownership: "lease", lender: "Sample leasing" } }), 5);
  const d = add(base({ car: {}, driving: { pkg: "fsd_owned", computer: "hw3", fsdMoved: "no" }, name: "You", email: me.email, asking: 26500 }), 26);
  offer(d, "desk", 24600, "Clean car. We counted FSD as still on it.", 2); move(d, "offered"); log(d, site.name, `Offered ${usd(24600)}`, true, 2); write(d, "desk", "Hi, thanks for the Software screen photo. It shows FSD is still on the car, so we counted it.", 2);
}
export const mine = () => rows.filter((r) => r.car.email === me.email);
export const myList = () => mine().map((r) => ({ ...r.car, offer: r.offers.find((o) => o.status === "open" && o.by === "desk") ?? null, unanswered: r.messages.at(-1)?.by === "desk" }));
export const sellerOf = (id: string): SellerView | null => { const r = mine().find((x) => x.car.id === id); return r ? ({ car: r.car, offers: r.offers, visit: r.visit, files: r.files, history: r.history.filter((h) => h.forSeller).map((h) => ({ id: h.id, text: h.text, at: h.createdAt })), asked: r.asked, messages: r.messages.map((m) => ({ id: m.id, by: m.by, text: m.text, at: m.createdAt })), days: nextDays(new Date()) } as unknown as SellerView) : null; };
export const deskOf = (id: string): DeskView | null => { const r = rows.find((x) => x.car.id === id); return r ? { ...r, price: priceOf(r.car.form) } : null; };
export const board = (): DeskRow[] => rows.map((r) => ({ ...r.car, offer: openOf(r) ?? null, visit: r.visit, asked: !!r.asked, wrote: r.messages.at(-1)?.by === "seller" }));

/* The same names as src/app/actions.ts */
export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const run = async <T extends object>(f: () => T | void): Promise<Result<T>> => { await new Promise((r) => setTimeout(r, 250)); try { return { ok: true, ...(f() ?? {}) } as Result<T>; } catch (e) { return { ok: false, error: e instanceof Oops ? e.message : "Check the form." }; } };
const must = (n: number) => { if (!(n >= 500)) throw new Oops("Enter at least $500"); return n; };
export const submitCar = (f: unknown, _: string) => run(() => { const p = carForm.parse(f); me.email = p.contact.email; return { id: add(p).car.id }; });
const mineOpen = (id: string) => { const r = get(id), o = openOf(r); if (!o) throw new Oops("That offer isn't open anymore."); return { r, o }; };
export const acceptOffer = (id: string, _: string) => run(() => { const { r, o } = mineOpen(id); settle(r, "accepted"); move(r, "accepted"); log(r, r.car.name, `Accepted ${usd(o.amount)}`, true); });
export const declineOffer = (id: string, _: string) => run(() => { const { r, o } = mineOpen(id); settle(r, "declined"); move(r, "closed"); log(r, r.car.name, `Declined ${usd(o.amount)}`, true); });
export const counterOffer = (id: string, _: string, n: number, note: string) => run(() => { const { r, o } = mineOpen(id); must(n); if (n <= o.amount) throw new Oops(`Your counter needs to be higher than our offer of ${usd(o.amount)}. If that price works, accept it.`); settle(r, "countered"); offer(r, "seller", n, note); move(r, "countered"); log(r, r.car.name, `Countered at ${usd(n)}`, true); });
export const askAgain = (id: string) => run(() => { log(get(id), "You", "Asked for a new offer", true); });
export const askVisit = (id: string, place: string, days: string[], part: string, address: string) => run(() => { const r = get(id); if (!days.length) throw new Oops("Pick at least one day in the next two weeks."); r.asked = { ...trip(r, place as Place, address, { days: [...days].sort(), part: part as DayPart }), startsAt: null, status: "asked" }; log(r, r.car.name, `Asked for an appointment: ${[...days].sort().map(dayLabel).join("; ")} (${dayParts[part as DayPart].toLowerCase()})`, true); });
export const setVisit = (id: string, v: { place: string; address: string; day: string; time: string }) => run(() => { const r = get(id), at = local(v.day, v.time); if (places[v.place as Place].needsAddress && v.address.trim().length < 8) throw new Oops("Enter the address where you'll meet the seller."); if (at.getTime() < Date.now() - 432e5) throw new Oops("That time has passed. Pick a later one."); move(r, "booked"); r.asked = null; r.visit = { ...trip(r, v.place as Place, v.address, { startsAt: at }), startsAt: at, status: "booked" }; log(r, site.name, `Appointment set for ${longDate(at)} at ${clock(at)}`, true); });
export const cancelVisit = (id: string) => run(() => { const r = get(id); r.visit = null; r.asked = null; if (r.car.status === "booked") move(r, "accepted"); log(r, r.car.name, "Cancelled the appointment", true); });
export const sendMessage = (id: string, t: string) => run(() => { write(get(id), "seller", t.trim()); });
export const replyMessage = (id: string, t: string) => run(() => { write(get(id), "desk", t.trim()); });
export const sendContact = (f: unknown, _: string) => run(() => { inbox = [{ id: uid(), ...contactForm.parse(f), doneAt: null, createdAt: new Date() }, ...inbox]; });
export const finishContact = (id: string, done: boolean) => run(() => { inbox = inbox.map((c) => (c.id === id ? { ...c, doneAt: done ? new Date() : null } : c)); });
export const dropContact = (id: string) => run(() => { inbox = inbox.filter((c) => c.id !== id); });
export const removeFile = (id: string) => run(() => { for (const r of rows) r.files = r.files.filter((f) => f.id !== id); urls.delete(id); });
export const eraseCar = (id: string) => run(() => { rows.splice(rows.indexOf(get(id)), 1); });
export const sendOffer = (id: string, n: number, note: string) => run(() => { const r = get(id); must(n); settle(r, "replaced"); r.visit = null; r.asked = null; offer(r, "desk", n, note); move(r, "offered"); log(r, who, `Offered ${usd(n)}`); log(r, site.name, `Offered ${usd(n)}`, true); });
export const takeCounter = (id: string) => run(() => { const { r, o } = mineOpen(id); settle(r, "accepted"); move(r, "accepted"); log(r, site.name, `Accepted your price of ${usd(o.amount)}`, true); });
export const saveBid = (id: string, d: string, n: number, note: string) => run(() => { const r = get(id); must(n); r.bids = [...r.bids.filter((b) => b.dealer !== d), { id: uid(), carId: id, dealer: d as Dealer, amount: n, note, updatedAt: new Date() }].sort((a, b) => b.amount - a.amount); });
export const savePlan = (id: string, p: string, buyer: string | null) => run(() => { const r = get(id); r.car = { ...r.car, plan: p as Plan, buyer: buyer as Dealer | null }; log(r, who, `Plan: ${plans[p as Plan]}`); });
export const addNote = (id: string, t: string) => run(() => { if (!t.trim()) throw new Oops("Write a note first"); log(get(id), who, t); });
export const markBought = (id: string, n: number) => run(() => { const r = get(id); if (!r.car.buyer) throw new Oops("Choose which dealer is buying the car first."); must(n); move(r, "bought"); r.car.boughtFor = n; r.visit = null; log(r, site.name, `Bought your car for ${usd(n)}`, true); });
export const closeCar = (id: string, why: string) => run(() => { if (!why.trim()) throw new Oops("Say why, so the team knows"); const r = get(id); settle(r, "replaced"); r.visit = null; r.asked = null; move(r, "closed"); log(r, who, `Closed: ${why}`); });
export const saveGuide = (g: any) => run(() => { must(g.base); if (g.atMiles < 0) throw new Oops("Enter the miles"); guide = [{ ...g, id: uid() }, ...guide.filter((x) => !(x.model === g.model && x.year === g.year && x.trim === g.trim))]; });
export const dropGuide = (id: string) => run(() => { guide = guide.filter((g) => g.id !== id); });
export const saveRule = (k: string, n: number) => run(() => { (rules as Record<string, number>)[k] = n; });

/* The same names as src/lib/session-client.ts and src/lib/upload.ts */
export const sendCode = async (_: string): Promise<string | null> => null;
export const checkCode = async (_: string, _code: string): Promise<string | null> => null;
export const signOut = async (): Promise<string | null> => null;
export const goTo = (p: string) => go(p);
const urls = new Map<string, string>();
export const fileUrl = (id: string) => urls.get(id) ?? "";
export async function sendFile(carId: string, slot: string, f: File): Promise<string | null> { const id = uid(); urls.set(id, await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(f); })); const r = get(carId); r.files = [...r.files, { id, slot: slot as Slot, type: f.type }]; return null; }
