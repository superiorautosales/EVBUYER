import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer, Header } from "@/components/chrome";
import { SignedIn } from "@/components/signed-in";
import { getPerson } from "@/server/auth";
import { inboxCount } from "@/server/cars";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: ReactNode }) {
  const p = await getPerson();
  return <><Header signedIn={!!p} />{p && <SignedIn email={p.email} staff={p.staff} inbox={p.staff ? await inboxCount() : 0} />}<main id="main" className="grow"><div className="wrap py-8 sm:py-12">{children}</div></main><Footer /></>;
}
