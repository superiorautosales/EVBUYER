import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins/email-otp";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { site } from "@/config/site";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { deliver } from "./mail";

function secret() {
  const s = process.env.BETTER_AUTH_SECRET;
  if (s) return s;
  if (process.env.VERCEL) throw new Error("BETTER_AUTH_SECRET is missing. Add it in Vercel: Project > Settings > Environment Variables, then redeploy.");
  return "local-only-secret-never-used-on-vercel";
}

async function make() {
  return betterAuth({
    baseURL: site.url,
    secret: secret(),
    database: drizzleAdapter(await getDb(), { provider: "pg", schema }),
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: true, storage: "database", window: 60, max: 60,
      customRules: { "/email-otp/send-verification-otp": { window: 600, max: 5 }, "/sign-in/email-otp": { window: 600, max: 10 } },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"] } },
    plugins: [emailOTP({
      otpLength: 6, expiresIn: 600, allowedAttempts: 5, storeOTP: "hashed",
      async sendVerificationOTP({ email, otp }) {
        await deliver({ to: email, subject: `${otp} is your ${site.name} code`, lines: [`Your sign-in code is ${otp}.`, "It works for 10 minutes. If you didn't ask for it, you can ignore this email."] });
      },
    })],
  });
}
let auth: ReturnType<typeof make> | undefined;
export const getAuth = () => (auth ??= make().catch((e) => { auth = undefined; throw e; }));

export type Person = { email: string; name: string; staff: boolean };
export const isStaff = (email: string) =>
  (process.env.STAFF_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).includes(email.toLowerCase());

export const getPerson = cache(async (): Promise<Person | null> => {
  const s = await (await getAuth()).api.getSession({ headers: await headers() });
  if (!s?.user.emailVerified) return null;
  return { email: s.user.email.toLowerCase(), name: s.user.name, staff: isStaff(s.user.email) };
});
export async function needPerson(next = "/account") {
  return (await getPerson()) ?? redirect(`/sign-in?next=${encodeURIComponent(next)}`);
}
/** Every desk page and desk action calls this first. */
export async function needStaff() {
  const p = await needPerson("/desk");
  if (!p.staff) redirect("/account");
  return p;
}
