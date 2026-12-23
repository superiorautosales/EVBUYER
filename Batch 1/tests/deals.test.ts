import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { getDb, openLocal, setDb } from "@/db";
import { mails, messages, offers } from "@/db/schema";
import { local } from "@/lib/when";
import * as cars from "@/server/cars";
import { sample } from "./sample";

const me = "pat@example.com", staff = "desk@example.com";
beforeAll(async () => { setDb(await openLocal()); process.env.STAFF_EMAILS = staff; vi.spyOn(console, "log").mockImplementation(() => {}); });
const start = async (email = me) => (await cars.submitCar({ ...sample(), contact: { ...sample().contact, email } })).id;
const open = async (id: string) => (await (await getDb()).select().from(offers).where(eq(offers.carId, id))).find((o) => o.status === "open")!;

describe("a sale from start to finish", () => {
  it("goes offer, counter, new offer, accept, booking, bought", async () => {
    const id = await start("full@example.com"), e = "full@example.com";
    await cars.sendOffer(id, staff, 21000, "Clean car");
    await expect(cars.answerOffer(id, e, (await open(id)).id, { kind: "counter", amount: 20000, note: "" })).rejects.toThrow(/higher/);
    await cars.answerOffer(id, e, (await open(id)).id, { kind: "counter", amount: 23500, note: "New tires" });
    expect((await cars.deskView(id)).car.status).toBe("countered");
    await cars.sendOffer(id, staff, 22500, "");
    await cars.answerOffer(id, e, (await open(id)).id, { kind: "accept" });
    const v = await cars.sellerView(id, e);
    await cars.askVisit(id, e, { place: "superior", address: "", days: v.days.slice(0, 2), part: "morning" });
    const asked = await cars.sellerView(id, e);
    expect(asked.car.status).toBe("accepted"); expect(asked.asked?.days).toEqual(v.days.slice(0, 2)); expect(asked.visit).toBeNull();
    expect((await cars.deskList()).find((r) => r.id === id)?.asked).toBe(true);
    await cars.setVisit(id, staff, { place: "superior", address: "", day: v.days[1], time: "10:15" });
    const set = await cars.sellerView(id, e);
    expect(set.car.status).toBe("booked"); expect(set.asked).toBeNull(); expect(set.visit?.startsAt).toEqual(local(v.days[1], "10:15"));
    await expect(cars.finishCar(id, staff, { kind: "bought", amount: 22500 })).rejects.toThrow(/dealer/);
    await cars.savePlan(id, staff, "auction", "dz");
    await cars.finishCar(id, staff, { kind: "bought", amount: 22500 });
    expect((await cars.sellerView(id, e)).car.boughtFor).toBe(22500);
    await expect(cars.eraseCar(id, e)).rejects.toThrow(/records/);
  });
});
describe("safety", () => {
  it("hides a car from everyone but its owner", async () => {
    const id = await start("own@example.com");
    await expect(cars.sellerView(id, "other@example.com")).rejects.toThrow();
    await cars.sendOffer(id, staff, 20000, "");
    await expect(cars.answerOffer(id, "other@example.com", (await open(id)).id, { kind: "accept" })).rejects.toThrow();
  });
  it("never shows bids, plans or desk notes to the seller", async () => {
    const id = await start("bids@example.com");
    await cars.saveBid(id, staff, "dz", 24444, "secretbid"); await cars.addNote(id, staff, "secretnote"); await cars.savePlan(id, staff, "auction", "dz");
    const seen = JSON.stringify(await cars.sellerView(id, "bids@example.com"));
    for (const s of ["24444", "secretbid", "secretnote", "auction", staff]) expect(seen).not.toContain(s);
  });
  it("accepts an offer once, even with two taps at the same time", async () => {
    const id = await start("twice@example.com"); await cars.sendOffer(id, staff, 20000, "");
    const o = (await open(id)).id;
    const r = await Promise.allSettled([1, 2].map(() => cars.answerOffer(id, "twice@example.com", o, { kind: "accept" })));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  });
  it("gives one time to one car", async () => {
    const ids = await Promise.all(["a1@example.com", "a2@example.com"].map(async (e) => { const id = await start(e); await cars.sendOffer(id, staff, 20000, ""); await cars.answerOffer(id, e, (await open(id)).id, { kind: "accept" }); return [id, e]; }));
    const day = (await cars.sellerView(ids[0][0], ids[0][1])).days[2];
    const r = await Promise.allSettled(ids.map(([id]) => cars.setVisit(id, staff, { place: "superior", address: "", day, time: "13:00" })));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(String((r.find((x) => x.status === "rejected") as PromiseRejectedResult).reason)).toMatch(/already has that time/);
  });
  it("keeps an appointment until the new time is set", async () => {
    const e = "move@example.com", id = await start(e); await cars.sendOffer(id, staff, 20000, "");
    await expect(cars.askVisit(id, e, { place: "superior", address: "", days: ["2099-01-01"], part: "any" })).rejects.toThrow(/at least one day/);
    const [a, b] = (await cars.sellerView(id, e)).days;
    await expect(cars.askVisit(id, e, { place: "superior", address: "", days: [a], part: "any" })).rejects.toThrow(/Agree on a price/);
    await cars.answerOffer(id, e, (await open(id)).id, { kind: "accept" });
    await cars.setVisit(id, staff, { place: "superior", address: "", day: a, time: "08:05" });
    await cars.askVisit(id, e, { place: "superior", address: "", days: [b], part: "any" });
    const mid = await cars.sellerView(id, e); expect(mid.visit).not.toBeNull(); expect(mid.asked).not.toBeNull(); expect(mid.car.status).toBe("booked");
    await cars.cancelVisit(id, e);
    const end = await cars.sellerView(id, e); expect([end.visit, end.asked, end.car.status]).toEqual([null, null, "accepted"]);
  });
  it("needs an address to come to someone", async () => {
    const e = "home@example.com", id = await start(e); await cars.sendOffer(id, staff, 20000, ""); await cars.answerOffer(id, e, (await open(id)).id, { kind: "accept" });
    await expect(cars.askVisit(id, e, { place: "mobile", address: "", days: (await cars.sellerView(id, e)).days.slice(0, 1), part: "any" })).rejects.toThrow(/street address/);
  });
  it("won't accept an expired offer", async () => {
    const id = await start("late@example.com"); await cars.sendOffer(id, staff, 20000, "");
    const o = (await open(id)).id; await (await getDb()).update(offers).set({ expiresAt: new Date(0) }).where(eq(offers.id, o));
    await expect(cars.answerOffer(id, "late@example.com", o, { kind: "accept" })).rejects.toThrow(/expired/);
    expect((await cars.runDaily()).expired).toBe(1);
    expect((await cars.deskView(id)).car.status).toBe("expired");
  });
  it("limits how many cars one email can send", async () => {
    for (let i = 0; i < 5; i++) await start("many@example.com");
    await expect(start("many@example.com")).rejects.toThrow(/five/);
  });
});
describe("messages", () => {
  it("go both ways, stay on their own car, and hide staff emails", async () => {
    const e = "talk@example.com", id = await start(e);
    await expect(cars.sendMessage(id, { by: "seller", email: "other@example.com" }, "hi")).rejects.toThrow();
    await cars.sendMessage(id, { by: "seller", email: e }, "Is Saturday OK?");
    expect((await cars.deskList()).find((r) => r.id === id)?.wrote).toBe(true);
    await cars.sendMessage(id, { by: "desk", who: staff }, "Yes, it is.");
    expect((await cars.deskList()).find((r) => r.id === id)?.wrote).toBe(false);
    expect((await cars.myCars(e))[0].unanswered).toBe(true);
    const v = await cars.sellerView(id, e);
    expect(v.messages.map((m) => [m.by, m.text])).toEqual([["seller", "Is Saturday OK?"], ["desk", "Yes, it is."]]); expect(JSON.stringify(v)).not.toContain(staff);
    await cars.eraseCar(id, e); expect(await (await getDb()).select().from(messages).where(eq(messages.carId, id))).toHaveLength(0);
  });
  it("saves contact page messages and stops floods", async () => {
    const c = { name: "Lee", email: "lee@example.com", phone: "", text: "Do you buy salvage?" };
    for (let i = 0; i < 3; i++) await cars.saveContact(c);
    await expect(cars.saveContact(c)).rejects.toThrow(/three messages/);
    const n = await cars.inboxCount(), [row] = await cars.inboxList(); await cars.finishContact(row.id, true); expect(await cars.inboxCount()).toBe(n - 1);
  });
});
describe("emails", () => {
  it("tries a failed email again the next day", async () => {
    process.env.RESEND_API_KEY = "re_test"; process.env.MAIL_FROM = "a@example.com";
    const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify({ name: "x", message: "down" }), { status: 500 }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const id = await start("retry@example.com");
    const row = async () => (await (await getDb()).select().from(mails).where(eq(mails.key, `${id}:received`)))[0];
    expect((await row()).sentAt).toBeNull();
    fetch.mockRestore(); delete process.env.RESEND_API_KEY;
    expect((await cars.runDaily(new Date(Date.now() + 864e5))).retried).toBeGreaterThan(0);
    expect((await row()).sentAt).not.toBeNull(); expect((await row()).body).toBeNull();
  });
  it("sends each reminder once", async () => {
    const id = await start("mail@example.com"); await cars.sendOffer(id, staff, 20000, "");
    const o = (await open(id)).id; await (await getDb()).update(offers).set({ expiresAt: new Date(Date.now() + 36e5) }).where(eq(offers.id, o));
    await cars.runDaily(); await cars.runDaily();
    expect(await (await getDb()).select().from(mails).where(eq(mails.key, `${o}:lastday`))).toHaveLength(1);
  });
});
