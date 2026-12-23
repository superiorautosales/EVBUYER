import { modelKeys, models } from "@/lib/tesla";
import { areaKeys, areaPath, areas, regions, type RegionKey } from "./places-we-serve";
import { guideKeys, guides } from "./guides";
import { modelPages } from "./content";

export type NavLink = { href: string; name: string; note?: string };
const g = (k: keyof typeof guides): NavLink => ({ href: `/${k}`, name: guides[k].menu, note: guides[k].short });
const loan: NavLink = { href: "/sell-tesla-with-loan-or-lease", name: "Loan or lease", note: "Payoffs, and what to ask" };
const fsd: NavLink = { href: "/does-my-tesla-have-fsd", name: "FSD check", note: "FSD, Enhanced Autopilot or basic" };
const best: NavLink = { href: "/best-place-to-sell-a-tesla", name: "Best place to sell", note: "Four ways compared" };

/** Every menu, footer list and card on the site reads from here. Add a page once. */
export const modelLinks: NavLink[] = modelKeys.map((k) => ({ href: `/sell-my-tesla/${k}`, name: models[k].name, note: modelPages[k].short }));
export const situations: NavLink[] = [g("what-is-my-tesla-worth"), g("tesla-trade-in-value"), loan, g("sell-damaged-tesla")];
export const guideLinks: NavLink[] = [fsd, g("tesla-battery-health"), g("tesla-inspection"), g("paperwork-to-sell-a-tesla"), best, { href: "/questions", name: "Questions", note: "Short answers to common ones" }];
export const companyLinks: NavLink[] = [{ href: "/how-it-works", name: "How it works" }, { href: "/about", name: "About us" }, { href: "/contact", name: "Contact" }, { href: "/privacy", name: "Privacy" }, { href: "/terms", name: "Terms" }, { href: "/photo-credits", name: "Photo credits" }];
export const regionLinks = (["west", "south", "middle", "east"] as RegionKey[]).map((r) => ({ key: r, name: regions[r], links: areaKeys.filter((k) => areas[k].region === r).map((k): NavLink => ({ href: areaPath(k), name: areas[k].name })) }));
/** Everything a search engine should know about. */
export const publicPaths = ["/", "/sell", "/sell-my-tesla", ...modelLinks.map((l) => l.href), ...situations.map((l) => l.href), "/locations", ...areaKeys.map(areaPath), "/guides", ...guideLinks.map((l) => l.href), ...companyLinks.map((l) => l.href)];
export const linkFor = (href: string): NavLink => [...modelLinks, ...situations, ...guideLinks, ...companyLinks, { href: "/locations", name: "Areas we serve", note: "Your city, its numbers and the drive" }].find((l) => l.href === href) ?? { href, name: href };
