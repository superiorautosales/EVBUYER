import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { guideKeys, guides } from "@/config/guides";
import { publicPaths } from "@/config/nav";
import { areaKeys, areaPath, areas, type AreaKey } from "@/config/places-we-serve";
import { tally, zips } from "@/config/tesla-counts";

const words = (k: AreaKey) => { const a = areas[k]; return [a.lede, ...a.sections.flatMap((s) => [s.h, ...s.p]), ...a.faq.flatMap((f) => [f.q, f.a])].join(" "); };
const bag = (t: string, n = 5) => { const w = t.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/); return new Set(w.slice(n - 1).map((_, i) => w.slice(i, i + n).join(" "))); };

describe("local pages", () => {
  it("each say something of their own", () => {
    for (const a of areaKeys) for (const b of areaKeys) if (a < b) {
      const x = bag(words(a)), y = bag(words(b)), same = [...x].filter((s) => y.has(s)).length;
      expect(same / Math.min(x.size, y.size), `${a} and ${b} share too much wording`).toBeLessThan(0.05);
    }
  });
  it("have enough to be worth a visit", () => { for (const k of areaKeys) expect(words(k).split(/\s+/).length, k).toBeGreaterThan(220); });
  it("name the place", () => { for (const k of areaKeys) expect(words(k), k).toContain(areas[k].name); });
  it("link to real neighbors", () => { for (const k of areaKeys) for (const n of areas[k].near) { expect(areas[n], `${k} > ${n}`).toBeTruthy(); expect(n).not.toBe(k); } });
  it("never ask a question twice across the site", () => { const q = areaKeys.flatMap((k) => areas[k].faq.map((f) => f.q)); expect(new Set(q).size).toBe(q.length); });
  it("have numbers that add up", () => { for (const k of areaKeys) { const t = tally(areas[k].zips); expect(t.early + t.mid + t.late).toBeLessThanOrEqual(t.t); expect(t.t).toBeGreaterThan(300); } expect(Object.keys(zips).length).toBe(31); });
  it("back up what the words claim", () => {
    const by = (f: (k: AreaKey) => number) => [...areaKeys].sort((a, b) => f(b) - f(a))[0], zip = Object.entries(zips), most = (f: (z: (typeof zips)[keyof typeof zips]) => number) => zip.filter(([, z]) => z.t).sort((a, b) => f(b[1]) - f(a[1]))[0][0];
    expect(by((k) => tally(areas[k].zips).t)).toBe("rancho-cucamonga");
    expect(by((k) => tally(areas[k].zips).up)).toBe("rialto");
    expect(most((z) => z.t)).toBe("92336"); expect(most((z) => z.t / z.all)).toBe("91708");
    expect(zips["92407"].t / tally(areas["san-bernardino"].zips).t).toBeGreaterThan(0.48);
    const chino = tally(areas.chino.zips); expect(chino.mid / chino.t).toBeGreaterThan(0.48); expect(chino.mid / chino.t).toBeLessThan(0.55);
    const share = (k: AreaKey) => tally(areas[k].zips).early / tally(areas[k].zips).t; expect(share("redlands")).toBeGreaterThan(Math.max(share("yucaipa"), share("san-bernardino")));
  });
});

describe("search and links", () => {
  const known = new Set<string>(publicPaths);
  it("has no broken links in the copy", () => {
    const text = [...areaKeys.map(words), ...guideKeys.flatMap((k) => guides[k].blocks.flatMap((b) => [...(b.p ?? []), ...(b.steps ?? []), ...(b.list ?? [])]))].join(" ");
    for (const [, to] of text.matchAll(/\]\((\/[^)]*)\)/g)) expect(known.has(to), to).toBe(true);
    for (const k of guideKeys) for (const to of guides[k].next) expect(known.has(to), to).toBe(true);
  });
  it("lists every page once, and every page exists", () => {
    expect(known.size).toBe(publicPaths.length);
    for (const p of publicPaths) { const dir = p === "/" ? "" : guideKeys.includes(p.slice(1) as never) ? "/[guide]" : p.startsWith("/locations/") ? "/locations/[area]" : p.startsWith("/sell-my-tesla/") ? "/sell-my-tesla/[model]" : p; expect(existsSync(`src/app/(site)${dir}/page.tsx`), p).toBe(true); }
  });
  it("fits titles and descriptions in a search result", () => {
    for (const k of areaKeys) { expect(`Sell my Tesla in ${areas[k].name}, CA | EV Offramp`.length, k).toBeLessThanOrEqual(60); expect(areas[k].meta.length, k).toBeLessThanOrEqual(160); expect(areas[k].meta.length, k).toBeGreaterThan(110); expect(areas[k].zips.length && areaPath(k)).toBeTruthy(); }
    for (const k of guideKeys) { expect(guides[k].title.length + " | EV Offramp".length, k).toBeLessThanOrEqual(62); expect(guides[k].description.length, k).toBeLessThanOrEqual(160); }
  });
});
