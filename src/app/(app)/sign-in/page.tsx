import { redirect } from "next/navigation";
import { SignIn } from "@/components/sign-in";
import { getPerson } from "@/server/auth";
export const metadata = { title: "Sign in" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  // Only pages on this site: one slash, then plain path characters.
  const to = typeof next === "string" && /^\/(account|desk)(\/[\w-]+)*$/.test(next) ? next : "/account";
  if (await getPerson()) redirect(to);
  return <div className="mx-auto max-w-md"><h1>Sign in</h1><p className="mb-6 mt-3">Use the email you sold with. We&apos;ll send a code, so there&apos;s no password to remember.</p><SignIn next={to} /></div>;
}
