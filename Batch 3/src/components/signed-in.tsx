"use client";
import Link from "next/link";
import { goTo, signOut } from "@/lib/session-client";
import { Button } from "./ui/button";
export function SignedIn({ email, staff, inbox = 0 }: { email: string; staff: boolean; inbox?: number }) {
  return <div className="border-b border-line bg-concrete"><div className="wrap flex flex-wrap items-center gap-x-5 text-base"><span className="mr-auto break-all py-2">{email}</span>{staff && <><Link className="py-2.5 font-semibold underline underline-offset-4" href="/desk">Buying desk</Link><Link className="py-2.5 font-semibold underline underline-offset-4" href="/desk/guide">Price guide</Link><Link className="py-2.5 font-semibold underline underline-offset-4" href="/desk/inbox">Website messages{inbox ? ` (${inbox})` : ""}</Link></>}<Button look="ghost" size="small" className="-mr-2 text-base" onClick={async () => { await signOut(); goTo("/"); }}>Sign out</Button></div></div>;
}
