import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canMove, statusKeys } from "@/lib/deal";
import { carForm, emptyDraft, errorsFor } from "@/lib/form";
import { estimate } from "@/lib/price";
import { readVin } from "@/lib/vin";
import { local, nextDays } from "@/lib/when";
import { compareTrade, takeHome } from "@/lib/money";
import { licenseUrl, photos } from "@/lib/photo";
import { checkZip } from "@/lib/zip";
import { sample } from "./sample";

describe("VIN", () => {
  it("reads model and year", () => expect(readVin("5yj3e1ea2kf317000")).toEqual({ ok: true, vin: "5YJ3E1EA2KF317000", model: "model-3", year: 2019 }));
  it("catches a typo", () => expect(readVin("5YJ3E1EA2KF317001").ok).toBe(false));
  it("turns away other brands", () => { const r = readVin("1HGCM82633A004352"); expect(!r.ok && r.reason).toMatch(/isn't a Tesla/); });
  it("explains length and bad letters", () => { expect(readVin("5YJ").ok).toBe(false); expect(readVin("5YJ3E1EA2KF31700O").ok).toBe(false); });
});

describe("form", () => {
  it("accepts a full form", () => expect(carForm.safeParse(sample()).success).toBe(true));
  it("lists what's missing", () => expect(Object.keys(errorsFor("car", emptyDraft().car)).sort()).toEqual(["miles", "model", "paint", "trim", "year"]));
  it("asks about moving FSD", () => expect(errorsFor("driving", { pkg: "fsd_owned", computer: "hw3", fsdMoved: null }).fsdMoved).toBeTruthy());
  it("needs a phone for texts", () => expect(errorsFor("contact", { ...sample().contact, phone: "", textsOk: true }).phone).toBeTruthy());
  it("cleans up phone and email", () => { const c = carForm.parse({ ...sample(), contact: { ...sample().contact, email: " Pat@Example.com ", phone: "+1 (909) 555-0100" } }).contact; expect([c.email, c.phone]).toEqual(["pat@example.com", "9095550100"]); });
});

describe("price", () => {
  const guide = { base: 20000, atMiles: 40000, perMile: 0.1 }, rules = { fsd_owned: 3000, hw3_fsd: -500, eap: 1200, accident: -2000 };
  const mid = (f = sample()) => { const r = estimate(f, guide, rules); return r.ok ? r.mid : r.reason; };
  it("adds up miles and options", () => expect(mid()).toBe(20000 + 1000 + 3000 - 500));
  it("gives nothing for FSD that moved or is a subscription", () => {
    const a = sample(); a.driving.fsdMoved = "yes"; expect(mid(a)).toBe(21000);
    const b = sample(); b.driving = { pkg: "fsd_sub", computer: "hw3", fsdMoved: null }; expect(mid(b)).toBe(21000);
  });
  it("prices Enhanced Autopilot by itself", () => { const f = sample(); f.driving = { pkg: "eap", computer: "hw3", fsdMoved: null }; expect(mid(f)).toBe(22200); });
  it("sends hard ones to a person", () => {
    const a = sample(); a.condition.issues = ["salvage"]; expect(mid(a)).toBe("Branded title");
    const b = sample(); b.ownership.ownership = "lease"; expect(mid(b)).toBe("Leased car");
    expect(estimate(sample(), null, rules).ok).toBe(false);
  });
});

describe("status", () => {
  it("never leaves bought", () => expect(statusKeys.some((s) => canMove("bought", s))).toBe(false));
  it("can't skip the offer", () => expect(canMove("submitted", "accepted")).toBe(false));
});

describe("booking times", () => {
  it("keeps 10 AM at 10 AM in winter and summer", () => { expect(local("2027-01-05", "10:00").toISOString()).toBe("2027-01-05T18:00:00.000Z"); expect(local("2027-07-06", "10:00").toISOString()).toBe("2027-07-06T17:00:00.000Z"); });
  it("offers the next 14 days on a Southern California calendar", () => {
    const days = nextDays(new Date("2027-01-09T05:00:00Z")); // still Friday the 8th here
    expect(days).toHaveLength(14); expect(days[0]).toBe("2027-01-09"); expect(days[13]).toBe("2027-01-22");
  });
});

describe("calculators", () => {
  it("works out what's left after the loan", () => { expect(takeHome(25000, 18000)).toBe(7000); expect(takeHome(25000, 27000)).toBe(-2000); });
  it("charges the same tax both ways, as California does", () => {
    const r = compareTrade({ tradeIn: 22000, ourOffer: 24000, nextCar: 45000, taxRate: 7.75 });
    expect(r).toEqual({ tax: 3488, tradePays: 26488, sellPays: 24488, gain: 2000 });
  });
});

describe("ZIP check", () => {
  it("knows our areas, our counties and the rest", () => {
    expect(checkZip("92336")).toEqual({ kind: "area", area: "fontana" }); expect(checkZip("91701")).toEqual({ kind: "area", area: "rancho-cucamonga" });
    expect(checkZip("90210")).toEqual({ kind: "yes" }); expect(checkZip("93001")).toEqual({ kind: "yes" });
    expect(checkZip("94105")).toEqual({ kind: "no" }); expect(checkZip("93101")).toEqual({ kind: "no" }); expect(checkZip("917")).toBeNull();
  });
});

describe("photos", () => {
  it("all exist and carry a full credit", () => { for (const [k, p] of Object.entries(photos)) { expect(existsSync(`public/img/${p.file}`), k).toBe(true); expect(p.credit.by && p.credit.title && p.credit.change && licenseUrl[p.credit.license], k).toBeTruthy(); } });
  it("leaves no uncredited file in the folder", () => { const known = new Set<string>(Object.values(photos).map((p) => p.file)); expect(readdirSync("public/img").filter((f) => !known.has(f))).toEqual([]); });
});
