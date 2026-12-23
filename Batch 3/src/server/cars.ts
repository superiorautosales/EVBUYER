import "server-only";
import { randomInt } from "node:crypto";
import { and, asc, desc, eq, gte, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import { dayParts, places, site, type DayPart, type Dealer, type Place } from "@/config/site";
import { getDb, type Db } from "@/db";
import { bids, cars, contacts, events, files, guide, messages, offers, rules, visits } from "@/db/schema";
import { canMove, photoSlots, plans, slotKeys, type Plan, type Slot, type Status } from "@/lib/deal";
import type { CarForm } from "@/lib/form";
import { estimate, type Rules } from "@/lib/price";
import { models } from "@/lib/tesla";
import { clock, dayLabel, local, longDate, nextDays, shortDate, usd } from "@/lib/when";
import { notify, notifyStaff, retryMail } from "./mail";
import { removeFile } from "./files";

/** A problem the person can fix. The message is shown to them as written. */
export class Oops extends Error {}
export type Car = typeof cars.$inferSelect;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export const carName = (c: Pick<Car, "year" | "model">) => `${c.year} ${models[c.model].name}`;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const makeRef = () => Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
const say = (tx: Db | Tx, carId: string, who: string, text: string, forSeller = false) => tx.insert(events).values({ carId, who, text, forSeller });

/** Moves a car only if nobody else changed it first. */
async function move(tx: Tx, car: Car, to: Status, extra: Partial<Car> = {}) {
  if (!canMove(car.status, to)) throw new Oops("This car has moved on since you opened the page. Refresh to see where it is.");
  const [row] = await tx.update(cars).set({ ...extra, status: to, updatedAt: new Date() }).where(and(eq(cars.id, car.id), eq(cars.status, car.status))).returning();
  if (!row) throw new Oops("Someone just changed this car. Refresh and try again.");
}
async function find(tx: Db | Tx, id: string, email?: string) {
  const [car] = await tx.select().from(cars).where(email ? and(eq(cars.id, id), eq(cars.email, email)) : eq(cars.id, id));
  if (!car) throw new Oops("We couldn't find that car.");
  return car;
}
const live = inArray(visits.status, ["asked", "booked"]);
const openOffer = async (tx: Tx, carId: string) => (await tx.select().from(offers).where(and(eq(offers.carId, carId), eq(offers.status, "open"))))[0];

/* ---------- Pricing ---------- */
export async function getRules(): Promise<Rules> {
  return Object.fromEntries((await (await getDb()).select().from(rules)).map((r) => [r.key, r.amount]));
}
export async function priceOf(form: Omit<CarForm, "contact">) {
  const db = await getDb();
  const [g] = await db.select().from(guide).where(and(eq(guide.model, form.car.model), eq(guide.year, form.car.year), eq(guide.trim, form.car.trim)));
  return estimate(form, g ?? null, await getRules());
}

/* ---------- Seller ---------- */
export async function submitCar(input: CarForm) {
  const db = await getDb();
  const { contact, ...form } = input;
  const day = new Date(Date.now() - 864e5);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(cars).where(and(eq(cars.email, contact.email), gte(cars.createdAt, day)));
  if (n >= 5) throw new Oops("You've sent five cars today. Sign in to see them, or try again tomorrow.");
  const price = await priceOf(form);
  const car = await db.transaction(async (tx) => {
    const [row] = await tx.insert(cars).values({
      ref: makeRef(), ...contact, form, vin: form.car.vin, zip: form.ownership.zip,
      model: form.car.model, year: form.car.year, trim: form.car.trim, miles: form.car.miles,
      low: price.ok ? price.low : null, high: price.ok ? price.high : null,
    }).returning();
    await say(tx, row.id, contact.name, contact.asking ? `Sent the car in and asked for ${usd(contact.asking)}` : "Sent the car in", true);
    if (!price.ok) await say(tx, row.id, "Site", `No automatic range: ${price.reason}`);
    return row;
  });
  await notify(`${car.id}:received`, {
    to: car.email, subject: `We have your ${carName(car)}`,
    lines: [`Thanks, ${car.name}. Your ${carName(car)} is with our buying team. Reference ${car.ref}.`, `We'll reply within ${site.replyPromise}. Adding photos now, including your Software screen, gets you a firmer offer.`],
    link: { label: "Add photos", path: `/account/${car.id}` },
  });
  await notifyStaff(`${car.id}:new`, {
    subject: `New: ${carName(car)}, ${car.miles.toLocaleString("en-US")} mi (${car.ref})`,
    lines: [`${car.name} in ${car.zip}.`, car.asking ? `Asking ${usd(car.asking)}.` : "No asking price.", price.ok ? `Guide range ${usd(price.low)} to ${usd(price.high)}.` : `Needs a person: ${price.reason}.`],
    link: { label: "Open on the desk", path: `/desk/${car.id}` },
  });
  return { id: car.id };
}

export async function myCars(email: string) {
  const db = await getDb();
  const list = await db.select().from(cars).where(eq(cars.email, email)).orderBy(desc(cars.createdAt));
  const open = list.length ? await db.select().from(offers).where(and(inArray(offers.carId, list.map((c) => c.id)), eq(offers.status, "open"), eq(offers.by, "desk"))) : [];
  const last = await lastMessages(list.map((c) => c.id));
  return list.map((c) => ({ ...c, offer: open.find((o) => o.carId === c.id) ?? null, unanswered: last.get(c.id)?.by === "desk" }));
}
/** The newest message on each car. */
async function lastMessages(ids: string[]) {
  const rows = ids.length ? await (await getDb()).selectDistinctOn([messages.carId]).from(messages).where(inArray(messages.carId, ids)).orderBy(messages.carId, desc(messages.createdAt)) : [];
  return new Map(rows.map((m) => [m.carId, m]));
}
const thread = async (db: Db, id: string) => db.select().from(messages).where(eq(messages.carId, id)).orderBy(asc(messages.createdAt));

/** What a seller may see. Partner bids, desk notes and plans are left out here on purpose. */
export async function sellerView(id: string, email: string) {
  const db = await getDb();
  const car = await find(db, id, email);
  const [allOffers, trips, pics, history, talk] = await Promise.all([
    db.select().from(offers).where(eq(offers.carId, id)).orderBy(desc(offers.createdAt)),
    db.select().from(visits).where(and(eq(visits.carId, id), live)),
    db.select({ id: files.id, slot: files.slot, type: files.type }).from(files).where(eq(files.carId, id)).orderBy(asc(files.createdAt)),
    db.select({ id: events.id, text: events.text, at: events.createdAt }).from(events).where(and(eq(events.carId, id), eq(events.forSeller, true))).orderBy(desc(events.createdAt)),
    thread(db, id),
  ]);
  const { plan: _p, buyer: _b, ...safe } = car;
  return { car: { ...safe, title: carName(car) }, offers: allOffers, visit: booked(trips), asked: trips.find((v) => v.status === "asked") ?? null, files: pics, history, messages: talk.map(({ id, by, text, createdAt }) => ({ id, by, text, at: createdAt })), days: nextDays(new Date()) };
}
export type SellerView = Awaited<ReturnType<typeof sellerView>>;

type Visit = typeof visits.$inferSelect;
type Booked = Visit & { startsAt: Date };
const booked = (v: Visit[]) => (v.find((x) => x.status === "booked" && x.startsAt) as Booked | undefined) ?? null;

export async function answerOffer(id: string, email: string, offerId: string, answer: { kind: "accept" } | { kind: "decline" } | { kind: "counter"; amount: number; note: string }) {
  const db = await getDb();
  const done = await db.transaction(async (tx) => {
    const car = await find(tx, id, email);
    const offer = await openOffer(tx, id);
    if (!offer || offer.id !== offerId || offer.by !== "desk") throw new Oops("That offer isn't open anymore. Refresh to see the latest one.");
    if (offer.expiresAt && offer.expiresAt < new Date()) throw new Oops("That offer has expired. Ask us for a new one below.");
    if (answer.kind === "counter") {
      if (answer.amount <= offer.amount) throw new Oops(`Your counter needs to be higher than our offer of ${usd(offer.amount)}. If that price works, accept it.`);
      await tx.update(offers).set({ status: "countered" }).where(eq(offers.id, offer.id));
      await tx.insert(offers).values({ carId: id, by: "seller", amount: answer.amount, note: answer.note });
      await move(tx, car, "countered");
      await say(tx, id, car.name, `Countered at ${usd(answer.amount)}`, true);
    } else {
      const yes = answer.kind === "accept";
      await tx.update(offers).set({ status: yes ? "accepted" : "declined" }).where(eq(offers.id, offer.id));
      await move(tx, car, yes ? "accepted" : "closed");
      await say(tx, id, car.name, yes ? `Accepted ${usd(offer.amount)}` : `Declined ${usd(offer.amount)}`, true);
    }
    return { car, offer };
  });
  const what = answer.kind === "accept" ? `accepted ${usd(done.offer.amount)}` : answer.kind === "decline" ? `declined ${usd(done.offer.amount)}` : `countered at ${usd(answer.amount)}`;
  await notifyStaff(`${offerId}:${answer.kind}`, { subject: `${done.car.name} ${what} (${done.car.ref})`, lines: [`${carName(done.car)}. ${done.car.name} ${what}.`], link: { label: "Open on the desk", path: `/desk/${id}` } });
}

export async function askAgain(id: string, email: string) {
  const db = await getDb();
  const car = await find(db, id, email);
  if (car.status !== "expired" && car.status !== "closed") throw new Oops("This car is already open.");
  const recent = await db.select({ id: events.id }).from(events).where(and(eq(events.carId, id), eq(events.text, "Asked for a new offer"), gte(events.createdAt, new Date(Date.now() - 864e5))));
  if (recent.length) throw new Oops("We already have your request from today. We'll email you when the offer is ready.");
  await say(db, id, car.name, "Asked for a new offer", true);
  await notifyStaff(`${id}:again:${Date.now()}`, { subject: `${car.name} wants a new offer (${car.ref})`, lines: [`${carName(car)}. The last offer is ${car.status}.`], link: { label: "Open on the desk", path: `/desk/${id}` } });
}

/** Inspections are by appointment only: the seller says what suits them, then a buyer sets the time. */
export async function askVisit(id: string, email: string, v: { place: Place; address: string; days: string[]; part: DayPart }) {
  const place = places[v.place];
  if (!place?.enabled) throw new Oops("Pick a place from the list.");
  if (place.needsAddress && v.address.trim().length < 8) throw new Oops("Enter the street address where we should meet you.");
  const open = nextDays(new Date()), days = [...new Set(v.days)].filter((d) => open.includes(d)).sort();
  if (!days.length) throw new Oops("Pick at least one day in the next two weeks.");
  if (days.length > 5) throw new Oops("Five days is plenty. Remove a few.");
  const when = `${days.map(dayLabel).join("; ")} (${dayParts[v.part].toLowerCase()})`, address = place.needsAddress ? v.address.trim() : "";
  const db = await getDb();
  const { car, ask } = await db.transaction(async (tx) => {
    const car = await find(tx, id, email);
    if (car.status !== "accepted" && car.status !== "booked") throw new Oops("Agree on a price first, then ask for an appointment.");
    await tx.update(visits).set({ status: "cancelled" }).where(and(eq(visits.carId, id), eq(visits.status, "asked")));
    const [ask] = await tx.insert(visits).values({ carId: id, place: v.place, address, days, part: v.part, status: "asked" }).returning();
    await tx.update(cars).set({ updatedAt: new Date() }).where(eq(cars.id, id));
    await say(tx, id, car.name, `Asked for an appointment: ${when}, ${place.label}`, true);
    return { car, ask };
  });
  await notifyStaff(`${ask.id}:asked`, { subject: `Appointment request: ${carName(car)} (${car.ref})`, lines: [`${car.name}, ${car.phone || car.email}, can do: ${when}.`, address || `${place.label}, ${place.detail}`, "Set the time on the desk and we'll email the seller."], link: { label: "Set the time", path: `/desk/${id}` } });
}
/** A buyer sets or moves the appointment. Works with or without a request, for sellers who call. */
export async function setVisit(id: string, who: string, v: { place: Place; address: string; day: string; time: string }) {
  const place = places[v.place];
  if (!place?.enabled) throw new Oops("Pick a place from the list.");
  if (place.needsAddress && v.address.trim().length < 8) throw new Oops("Enter the address where you'll meet the seller.");
  const startsAt = local(v.day, v.time);
  if (startsAt.getTime() < Date.now() - 12 * 36e5) throw new Oops("That time has passed. Pick a later one.");
  const db = await getDb();
  const { car, visit } = await db.transaction(async (tx) => {
    const car = await find(tx, id);
    await tx.update(visits).set({ status: "cancelled" }).where(and(eq(visits.carId, id), live));
    await move(tx, car, "booked");
    const [visit] = await tx.insert(visits).values({ carId: id, place: v.place, address: place.needsAddress ? v.address.trim() : "", startsAt }).returning();
    await say(tx, id, who, `Set the appointment for ${longDate(startsAt)} at ${clock(startsAt)}`);
    await say(tx, id, site.name, `Appointment set for ${longDate(startsAt)} at ${clock(startsAt)}, ${place.label}`, true);
    return { car, visit };
  }).catch((e) => { throw String(e?.cause ?? e).includes("visits_one_per_time") ? new Oops("Another car already has that time. Pick a different one.") : e; });
  const where = place.needsAddress ? visit.address : `${place.label}, ${place.detail}. We'll send you directions before you leave`;
  await notify(`${visit.id}:booked`, {
    to: car.email, subject: `Your appointment: ${shortDate(startsAt)} at ${clock(startsAt)}`,
    lines: [`We'll see your ${carName(car)} on ${longDate(startsAt)} at ${clock(startsAt)}.`, `Where: ${where}.`, "Bring your driver's license, all your keys, the title or registration, and your loan details if you have one. Charge the car to at least 50%.", "Can't make it? Ask for another day from your account."],
    link: { label: "See your appointment", path: `/account/${id}` },
  });
}
export async function cancelVisit(id: string, email: string) {
  const db = await getDb();
  const car = await db.transaction(async (tx) => {
    const car = await find(tx, id, email);
    const gone = await tx.update(visits).set({ status: "cancelled" }).where(and(eq(visits.carId, id), live)).returning();
    if (!gone.length) throw new Oops("There's no appointment to cancel.");
    if (car.status === "booked") await move(tx, car, "accepted");
    await say(tx, id, car.name, gone.some((v) => v.status === "booked" || car.status === "booked") ? "Cancelled the appointment" : "Took back the appointment request", true);
    return car;
  });
  await notifyStaff(`${id}:cancel:${Date.now()}`, { subject: `Appointment cancelled: ${carName(car)} (${car.ref})`, lines: [`${car.name} cancelled. The price you agreed on still stands.`], link: { label: "Open on the desk", path: `/desk/${id}` } });
}

/* ---------- Messages ---------- */
/** Adds a line to a car's conversation and emails the other side. */
export async function sendMessage(id: string, from: { by: "seller"; email: string } | { by: "desk"; who: string }, text: string) {
  const db = await getDb(), seller = from.by === "seller";
  const car = await find(db, id, seller ? from.email : undefined);
  if (seller) {
    const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(messages).where(and(eq(messages.carId, id), eq(messages.by, "seller"), gte(messages.createdAt, new Date(Date.now() - 864e5))));
    if (n >= 20) throw new Oops("That's 20 messages today. Give us a little time to answer, or call us.");
  }
  const [m] = await db.insert(messages).values({ carId: id, by: from.by, who: seller ? car.name : from.who, text }).returning();
  await db.update(cars).set({ updatedAt: new Date() }).where(eq(cars.id, id));
  if (seller) await notifyStaff(`${m.id}:message`, { subject: `${car.name} wrote about the ${carName(car)} (${car.ref})`, lines: [text], link: { label: "Answer on the desk", path: `/desk/${id}` } });
  else await notify(`${m.id}:message`, { to: car.email, subject: `A message about your ${carName(car)}`, lines: ["Your buyer wrote:", text], link: { label: "Answer in your account", path: `/account/${id}` } });
}

/* ---------- Contact page ---------- */
export async function saveContact(c: { name: string; email: string; phone: string; text: string }) {
  const db = await getDb(), day = gte(contacts.createdAt, new Date(Date.now() - 864e5));
  const count = async (w: typeof day) => (await db.select({ n: sql<number>`count(*)::int` }).from(contacts).where(w))[0].n;
  if (await count(and(day, eq(contacts.email, c.email))!) >= 3) throw new Oops("We already have three messages from you today. We'll answer those first.");
  if (await count(day) >= 300) throw new Oops("Our inbox is full right now. Please call us instead.");
  const [row] = await db.insert(contacts).values(c).returning();
  await notifyStaff(`${row.id}:contact`, { subject: `Website message from ${c.name}`, lines: [c.text, `${c.email}${c.phone ? `, ${c.phone}` : ""}`], link: { label: "Open the inbox", path: "/desk/inbox" }, replyTo: c.email });
}
export const inboxList = async () => (await getDb()).select().from(contacts).orderBy(sql`${contacts.doneAt} is not null`, desc(contacts.createdAt)).limit(200);
export const inboxCount = async () => (await (await getDb()).select({ n: sql<number>`count(*)::int` }).from(contacts).where(isNull(contacts.doneAt)))[0].n;
export async function finishContact(id: string, done: boolean) { await (await getDb()).update(contacts).set({ doneAt: done ? new Date() : null }).where(eq(contacts.id, id)); }
export async function dropContact(id: string) { await (await getDb()).delete(contacts).where(eq(contacts.id, id)); }

/** Erases a seller's car, its files and its history, unless we already bought it. */
export async function eraseCar(id: string, email: string) {
  const db = await getDb();
  const car = await find(db, id, email);
  if (car.status === "bought") throw new Oops("We have to keep records of cars we bought. Contact us about anything else.");
  const pics = await db.select().from(files).where(eq(files.carId, id));
  for (const f of pics) await removeFile(f.key);
  await db.delete(cars).where(and(eq(cars.id, id), ne(cars.status, "bought")));
}

/* ---------- Desk ---------- */
export async function deskList() {
  const db = await getDb();
  const [list, open, next] = await Promise.all([
    db.select().from(cars).orderBy(desc(cars.updatedAt)).limit(500),
    db.select().from(offers).where(eq(offers.status, "open")),
    db.select().from(visits).where(live).orderBy(asc(visits.startsAt)),
  ]);
  const last = await lastMessages(list.map((c) => c.id));
  return list.map((c) => { const trips = next.filter((v) => v.carId === c.id); return { ...c, title: carName(c), offer: open.find((o) => o.carId === c.id) ?? null, visit: booked(trips), asked: trips.some((v) => v.status === "asked"), wrote: last.get(c.id)?.by === "seller" }; });
}
export type DeskRow = Awaited<ReturnType<typeof deskList>>[number];

export async function deskView(id: string) {
  const db = await getDb();
  const car = await find(db, id);
  const [o, b, v, f, h, price, talk] = await Promise.all([
    db.select().from(offers).where(eq(offers.carId, id)).orderBy(desc(offers.createdAt)),
    db.select().from(bids).where(eq(bids.carId, id)).orderBy(desc(bids.amount)),
    db.select().from(visits).where(and(eq(visits.carId, id), live)),
    db.select({ id: files.id, slot: files.slot, type: files.type }).from(files).where(eq(files.carId, id)).orderBy(asc(files.createdAt)),
    db.select().from(events).where(eq(events.carId, id)).orderBy(desc(events.createdAt)),
    priceOf(car.form),
    thread(db, id),
  ]);
  return { car: { ...car, title: carName(car) }, offers: o, bids: b, visit: booked(v), asked: v.find((x) => x.status === "asked") ?? null, messages: talk, files: f, history: h, price };
}
export type DeskView = Awaited<ReturnType<typeof deskView>>;

export async function sendOffer(id: string, who: string, amount: number, note: string) {
  const db = await getDb();
  const expiresAt = new Date(Date.now() + site.offerDays * 864e5);
  const { car, offer } = await db.transaction(async (tx) => {
    const car = await find(tx, id);
    await tx.update(offers).set({ status: "replaced" }).where(and(eq(offers.carId, id), eq(offers.status, "open")));
    await tx.update(visits).set({ status: "cancelled" }).where(and(eq(visits.carId, id), or(eq(visits.status, "asked"), and(eq(visits.status, "booked"), gte(visits.startsAt, new Date())))));
    const [offer] = await tx.insert(offers).values({ carId: id, by: "desk", amount, note, expiresAt }).returning();
    await move(tx, car, "offered");
    await say(tx, id, who, `Offered ${usd(amount)}`);
    await say(tx, id, site.name, `Offered ${usd(amount)}, good through ${longDate(expiresAt)}`, true);
    return { car, offer };
  });
  await notify(`${offer.id}:offer`, {
    to: car.email, subject: `Your offer: ${usd(amount)} for your ${carName(car)}`,
    lines: [`We'd like to buy your ${carName(car)} for ${usd(amount)}.`, ...(note ? [note] : []), `The offer is good through ${longDate(expiresAt)}, once we check that the car matches what you told us. You can accept, counter or decline from your account.`],
    link: { label: "See your offer", path: `/account/${id}` },
  });
}

export async function takeCounter(id: string, who: string) {
  const db = await getDb();
  const { car, amount, key } = await db.transaction(async (tx) => {
    const car = await find(tx, id);
    const offer = await openOffer(tx, id);
    if (!offer || offer.by !== "seller") throw new Oops("There's no open counter on this car.");
    await tx.update(offers).set({ status: "accepted" }).where(eq(offers.id, offer.id));
    await move(tx, car, "accepted");
    await say(tx, id, who, `Took the counter of ${usd(offer.amount)}`);
    await say(tx, id, site.name, `Accepted your price of ${usd(offer.amount)}`, true);
    return { car, amount: offer.amount, key: offer.id };
  });
  await notify(`${key}:taken`, { to: car.email, subject: `Yes to ${usd(amount)} for your ${carName(car)}`, lines: [`We accept your price of ${usd(amount)}.`, "The next step is a short inspection, by appointment. Tell us which days suit you."], link: { label: "Ask for an appointment", path: `/account/${id}` } });
}

export async function saveBid(id: string, who: string, dealer: Dealer, amount: number, note: string) {
  const db = await getDb();
  await find(db, id);
  await db.insert(bids).values({ carId: id, dealer, amount, note }).onConflictDoUpdate({ target: [bids.carId, bids.dealer], set: { amount, note, updatedAt: new Date() } });
  await say(db, id, who, `${dealer === "dz" ? "DZ Motors" : "Superior Auto Sales"} bid ${usd(amount)}`);
}
export async function savePlan(id: string, who: string, plan: Plan, buyer: Dealer | null) {
  const db = await getDb();
  await db.update(cars).set({ plan, buyer, updatedAt: new Date() }).where(eq(cars.id, id));
  await say(db, id, who, `Plan: ${plans[plan]}${buyer ? `, bought by ${buyer === "dz" ? "DZ Motors" : "Superior Auto Sales"}` : ""}`);
}
export async function addNote(id: string, who: string, text: string) {
  await say(await getDb(), id, who, text);
}
export async function finishCar(id: string, who: string, how: { kind: "bought"; amount: number } | { kind: "closed"; why: string }) {
  const db = await getDb();
  const car = await db.transaction(async (tx) => {
    const car = await find(tx, id);
    if (how.kind === "bought") {
      if (!car.buyer) throw new Oops("Choose which dealer is buying the car first.");
      await tx.update(visits).set({ status: "done" }).where(and(eq(visits.carId, id), eq(visits.status, "booked")));
      await move(tx, car, "bought", { boughtFor: how.amount });
      await say(tx, id, site.name, `Bought your car for ${usd(how.amount)}`, true);
    } else {
      await tx.update(offers).set({ status: "replaced" }).where(and(eq(offers.carId, id), eq(offers.status, "open")));
      await tx.update(visits).set({ status: "cancelled" }).where(and(eq(visits.carId, id), live));
      await move(tx, car, "closed");
      await say(tx, id, who, `Closed: ${how.why}`);
      await say(tx, id, site.name, "We can't make an offer on this car right now", true);
    }
    return car;
  });
  await notify(`${id}:${how.kind}:${Date.now()}`, how.kind === "bought"
    ? { to: car.email, subject: `Your ${carName(car)} is sold`, lines: [`We bought your ${carName(car)} for ${usd(how.amount)}. Thank you.`, "Do these two things today: remove the car from your Tesla account, and file a Notice of Transfer and Release of Liability with the California DMV at dmv.ca.gov."], link: { label: "See the details", path: `/account/${id}` } }
    : { to: car.email, subject: `About your ${carName(car)}`, lines: ["We can't make an offer on this car right now.", "If something changes, such as the miles, the title or a repair, ask for a new offer from your account."], link: { label: "Open your account", path: `/account/${id}` } });
}

export async function guideRows() {
  return (await getDb()).select().from(guide).orderBy(asc(guide.model), desc(guide.year), asc(guide.trim));
}
export async function saveGuide(row: Omit<typeof guide.$inferInsert, "id" | "updatedAt">) {
  await (await getDb()).insert(guide).values(row).onConflictDoUpdate({ target: [guide.model, guide.year, guide.trim], set: { base: row.base, atMiles: row.atMiles, perMile: row.perMile, updatedAt: new Date() } });
}
export async function dropGuide(id: string) { await (await getDb()).delete(guide).where(eq(guide.id, id)); }
export async function saveRule(key: string, amount: number) {
  await (await getDb()).insert(rules).values({ key, amount }).onConflictDoUpdate({ target: rules.key, set: { amount } });
}

/* ---------- Daily job ---------- */
export async function runDaily(now = new Date()) {
  const db = await getDb();
  const out = { retried: await retryMail(now), expired: 0, lastDay: 0, visits: 0, photos: 0 };
  for (const o of await db.select().from(offers).where(and(eq(offers.status, "open"), eq(offers.by, "desk"), lt(offers.expiresAt, now)))) {
    await db.transaction(async (tx) => {
      const car = await find(tx, o.carId);
      const gone = await tx.update(offers).set({ status: "expired" }).where(and(eq(offers.id, o.id), eq(offers.status, "open"))).returning();
      if (!gone.length || car.status !== "offered") return;
      await move(tx, car, "expired");
      await say(tx, car.id, site.name, `The ${usd(o.amount)} offer expired`, true);
      out.expired++;
    });
  }
  const soon = new Date(now.getTime() + 48 * 36e5);
  for (const { o, car } of await db.select({ o: offers, car: cars }).from(offers).innerJoin(cars, eq(cars.id, offers.carId)).where(and(eq(offers.status, "open"), eq(offers.by, "desk"), gte(offers.expiresAt, now), lt(offers.expiresAt, soon)))) {
    await notify(`${o.id}:lastday`, { to: car.email, subject: `Your ${usd(o.amount)} offer ends ${shortDate(o.expiresAt!)}`, lines: [`Our offer of ${usd(o.amount)} for your ${carName(car)} ends ${longDate(o.expiresAt!)} at ${clock(o.expiresAt!)}.`], link: { label: "See your offer", path: `/account/${car.id}` } });
    out.lastDay++;
  }
  for (const { v: trip, car } of await db.select({ v: visits, car: cars }).from(visits).innerJoin(cars, eq(cars.id, visits.carId)).where(and(eq(visits.status, "booked"), gte(visits.startsAt, now), lt(visits.startsAt, new Date(now.getTime() + 36 * 36e5))))) {
    const v = { ...trip, startsAt: trip.startsAt! };
    await notify(`${v.id}:reminder`, { to: car.email, subject: `Reminder: appointment ${shortDate(v.startsAt)} at ${clock(v.startsAt)}`, lines: [`We'll see your ${carName(car)} on ${longDate(v.startsAt)} at ${clock(v.startsAt)}.`, "Bring your driver's license, all your keys, and the title or registration."], link: { label: "See your appointment", path: `/account/${car.id}` } });
    out.visits++;
  }
  const quiet = await db.select({ car: cars }).from(cars).leftJoin(files, eq(files.carId, cars.id)).where(and(eq(cars.status, "submitted"), isNull(files.id), lt(cars.createdAt, new Date(now.getTime() - 20 * 36e5)), gte(cars.createdAt, new Date(now.getTime() - 72 * 36e5))));
  for (const { car } of quiet) {
    const need = slotKeys.filter((s) => photoSlots[s].needed).length;
    await notify(`${car.id}:photos`, { to: car.email, subject: `${need} photos to go on your ${carName(car)}`, lines: ["Your car is with our buying team, but we don't have photos yet.", "The Software screen matters most. It shows whether your car has FSD, Enhanced Autopilot or basic Autopilot."], link: { label: "Add photos", path: `/account/${car.id}` } });
    out.photos++;
  }
  return out;
}

/* ---------- Files ---------- */
export async function addFile(carId: string, email: string, f: { slot: Slot; key: string; type: string; size: number }) {
  const db = await getDb();
  await find(db, carId, email);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(files).where(eq(files.carId, carId));
  if (n >= 30) throw new Oops("You've added 30 files. Remove one to add another.");
  const [row] = await db.insert(files).values({ carId, ...f }).returning();
  return row;
}
export async function fileFor(id: string, person: { email: string; staff: boolean }) {
  const [row] = await (await getDb()).select({ f: files, email: cars.email }).from(files).innerJoin(cars, eq(cars.id, files.carId)).where(eq(files.id, id));
  return row && (person.staff || row.email === person.email) ? row.f : null;
}
export async function deleteFile(id: string, email: string) {
  const db = await getDb();
  const [row] = await db.select({ f: files, email: cars.email }).from(files).innerJoin(cars, eq(cars.id, files.carId)).where(eq(files.id, id));
  if (!row || row.email !== email) throw new Oops("That file is already gone.");
  await db.delete(files).where(eq(files.id, id));
  await removeFile(row.f.key);
}
export const ownsCar = async (id: string, email: string) => !!(await find(await getDb(), id, email).catch(() => null));
