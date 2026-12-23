/** Fills the LOCAL database with made-up guide prices, so the instant range shows while you build. */
import { openLocal } from "../src/db";
import { guide, rules } from "../src/db/schema";

if (process.env.DATABASE_URL) { console.error("This only fills the local database. Remove DATABASE_URL from .env.local to use it."); process.exit(1); }
const db = await openLocal(".data/db");
await db.insert(guide).values([
  { model: "model-3", year: 2019, trim: "Standard Range / RWD", base: 14000, atMiles: 60000, perMile: 0.08 },
  { model: "model-3", year: 2022, trim: "Long Range AWD", base: 22000, atMiles: 45000, perMile: 0.1 },
  { model: "model-y", year: 2022, trim: "Long Range AWD", base: 25500, atMiles: 45000, perMile: 0.11 },
]).onConflictDoNothing();
await db.insert(rules).values(Object.entries({ fsd_owned: 3000, eap: 1200, hw4: 800, hw3_fsd: -800, wear_great: 400, wear_fair: -1200, wear_rough: -3000, accident: -2000, battery: -4000, glass: -900, screen: -1200, tires: -800, keys: -200, tow: 300, charger: 150 }).map(([key, amount]) => ({ key, amount }))).onConflictDoNothing();
console.log("Added made-up sample prices. Don't use these numbers for real offers.");
process.exit(0);
