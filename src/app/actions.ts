"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { dayParts, dealers, places, type DayPart, type Dealer, type Place } from "@/config/site";
import { planKeys } from "@/lib/deal";
import { carForm, contactForm } from "@/lib/form";
import { ruleKeys } from "@/lib/price";
import { modelKeys } from "@/lib/tesla";
import { needPerson, needStaff } from "@/server/auth";
import * as cars from "@/server/cars";

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
async function run<T extends object>(fn: () => Promise<T | void>): Promise<Result<T>> {
  try {
    const r = await fn();
    revalidatePath("/account", "layout");
    revalidatePath("/desk", "layout");
    return { ok: true, ...(r ?? {}) } as Result<T>;
  } catch (e) {
    if (e instanceof cars.Oops) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Check the form" };
    if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_")) throw e;
    console.error(e);
    return { ok: false, error: "That didn't save. Try again in a minute." };
  }
}
const id = z.uuid();
const amount = z.number("Enter a dollar amount").int("Use whole dollars").min(500, "Enter at least $500").max(500_000, "That looks too high");
const note = z.string().trim().max(1000, "Keep it under 1,000 characters");
const message = z.string().trim().min(1, "Write a message first").max(2000, "Keep it under 2,000 characters");
const place = z.enum(Object.keys(places) as [Place, ...Place[]], "Pick a place");
const address = z.string().max(200, "Keep the address under 200 characters");
const dealer = z.enum(Object.keys(dealers) as [Dealer, ...Dealer[]], "Pick the dealer");

/* Anyone. The website field is hidden: people leave it empty and bots fill it in. */
export async function submitCar(form: unknown, website: string): Promise<Result<{ id: string }>> {
  if (website) return { ok: true, id: "" };
  return run(async () => cars.submitCar(carForm.parse(form)));
}

export async function sendContact(form: unknown, website: string): Promise<Result> {
  if (website) return { ok: true };
  return run(() => cars.saveContact(contactForm.parse(form)));
}

/* Signed-in sellers */
export async function acceptOffer(carId: string, offerId: string) {
  const p = await needPerson();
  return run(() => cars.answerOffer(id.parse(carId), p.email, id.parse(offerId), { kind: "accept" }));
}
export async function declineOffer(carId: string, offerId: string) {
  const p = await needPerson();
  return run(() => cars.answerOffer(id.parse(carId), p.email, id.parse(offerId), { kind: "decline" }));
}
export async function counterOffer(carId: string, offerId: string, value: number, text: string) {
  const p = await needPerson();
  return run(() => cars.answerOffer(id.parse(carId), p.email, id.parse(offerId), { kind: "counter", amount: amount.parse(value), note: note.parse(text) }));
}
export async function askAgain(carId: string) {
  const p = await needPerson();
  return run(() => cars.askAgain(id.parse(carId), p.email));
}
export async function askVisit(carId: string, where: string, days: string[], part: string, addr: string) {
  const p = await needPerson();
  return run(() => cars.askVisit(id.parse(carId), p.email, { place: place.parse(where), days: z.array(z.iso.date()).max(14).parse(days), part: z.enum(Object.keys(dayParts) as [DayPart, ...DayPart[]], "Pick a part of the day").parse(part), address: address.parse(addr) }));
}
export async function sendMessage(carId: string, text: string) {
  const p = await needPerson();
  return run(() => cars.sendMessage(id.parse(carId), { by: "seller", email: p.email }, message.parse(text)));
}
export async function cancelVisit(carId: string) {
  const p = await needPerson();
  return run(() => cars.cancelVisit(id.parse(carId), p.email));
}
export async function removeFile(fileId: string) {
  const p = await needPerson();
  return run(() => cars.deleteFile(id.parse(fileId), p.email));
}
export async function eraseCar(carId: string) {
  const p = await needPerson();
  return run(() => cars.eraseCar(id.parse(carId), p.email));
}

/* Desk */
export async function sendOffer(carId: string, value: number, text: string) {
  const p = await needStaff();
  return run(() => cars.sendOffer(id.parse(carId), p.email, amount.parse(value), note.parse(text)));
}
export async function takeCounter(carId: string) {
  const p = await needStaff();
  return run(() => cars.takeCounter(id.parse(carId), p.email));
}
export async function saveBid(carId: string, who: string, value: number, text: string) {
  const p = await needStaff();
  return run(() => cars.saveBid(id.parse(carId), p.email, dealer.parse(who), amount.parse(value), note.parse(text)));
}
export async function savePlan(carId: string, plan: string, buyer: string | null) {
  const p = await needStaff();
  return run(() => cars.savePlan(id.parse(carId), p.email, z.enum(planKeys).parse(plan), dealer.nullable().parse(buyer)));
}
export async function addNote(carId: string, text: string) {
  const p = await needStaff();
  return run(() => cars.addNote(id.parse(carId), p.email, note.min(1, "Write a note first").parse(text)));
}
export async function setVisit(carId: string, v: { place: string; address: string; day: string; time: string }) {
  const p = await needStaff();
  return run(() => cars.setVisit(id.parse(carId), p.email, { place: place.parse(v.place), address: address.parse(v.address), day: z.iso.date("Pick a day").parse(v.day), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a time").parse(v.time) }));
}
export async function replyMessage(carId: string, text: string) {
  const p = await needStaff();
  return run(() => cars.sendMessage(id.parse(carId), { by: "desk", who: p.email }, message.parse(text)));
}
export async function finishContact(contactId: string, done: boolean) {
  await needStaff();
  return run(() => cars.finishContact(id.parse(contactId), z.boolean().parse(done)));
}
export async function dropContact(contactId: string) {
  await needStaff();
  return run(() => cars.dropContact(id.parse(contactId)));
}
export async function markBought(carId: string, value: number) {
  const p = await needStaff();
  return run(() => cars.finishCar(id.parse(carId), p.email, { kind: "bought", amount: amount.parse(value) }));
}
export async function closeCar(carId: string, why: string) {
  const p = await needStaff();
  return run(() => cars.finishCar(id.parse(carId), p.email, { kind: "closed", why: note.min(1, "Say why, so the team knows").parse(why) }));
}
export async function saveGuide(row: unknown) {
  await needStaff();
  return run(() => cars.saveGuide(z.object({
    model: z.enum(modelKeys), year: z.number().int().min(2012).max(2100), trim: z.string().min(1).max(60),
    base: amount, atMiles: z.number("Enter the miles").int().min(0).max(300_000), perMile: z.number("Enter dollars per mile").min(0).max(5, "That's a lot per mile"),
  }).parse(row)));
}
export async function dropGuide(rowId: string) {
  await needStaff();
  return run(() => cars.dropGuide(id.parse(rowId)));
}
export async function saveRule(key: string, value: number) {
  await needStaff();
  return run(() => cars.saveRule(z.enum(ruleKeys as [string, ...string[]]).parse(key), z.number("Enter a dollar amount").int().min(-100_000).max(100_000).parse(value)));
}
