import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is empty. Put it in .env.local first. The local database updates by itself."); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1 });
await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
await sql.end();
console.log("Database is up to date.");
