import { IconMessage } from "@tabler/icons-react";
import Link from "next/link";
import { exitFor, statuses } from "@/lib/deal";
import { num, usd } from "@/lib/when";
import type { myCars } from "@/server/cars";
import { models } from "@/lib/tesla";
import { Photo } from "./photo";
import { Road } from "./seller-car";
import { Button } from "./ui/button";

export function AccountList({ cars }: { cars: Awaited<ReturnType<typeof myCars>> }) {
  if (!cars.length) return (
    <div className="max-w-xl"><h1>No cars yet</h1><p className="mb-6 mt-3">Send us your Tesla and its offer will show up here.</p><Button asChild look="exit"><Link href="/sell">Get an offer</Link></Button></div>
  );
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1>My cars</h1><Button asChild look="line"><Link href="/sell">Sell another Tesla</Link></Button></div>
      <ul className="grid gap-5">{cars.map((c) => (
        <li key={c.id}><Link href={`/account/${c.id}`} className="group grid overflow-hidden rounded-2xl border-2 border-line bg-paper hover:border-link md:grid-cols-[16rem_1fr_1.1fr] md:items-center">
          <span className="relative h-36 overflow-hidden md:h-full md:min-h-44"><Photo name={c.model} fit="card" alt="" sizes="24rem" className="transition-transform duration-700 group-hover:scale-105" /></span><span className="p-5"><span className="block font-sign text-2xl font-bold leading-tight">{c.year} {models[c.model].name}</span><span className="text-muted">{c.trim}, {num(c.miles)} miles</span>
            <span className="mt-2 block font-semibold">{c.offer ? <>Offer ready: <span className="font-sign text-2xl font-extrabold">{usd(c.offer.amount)}</span></> : statuses[c.status].label}</span>{c.unanswered && <span className="mt-1 inline-flex items-center gap-1.5 text-exit"><IconMessage aria-hidden="true" size={20} />Message from your buyer</span>}</span>
          <span className="px-5 pb-5 md:py-5"><Road at={exitFor(c.status)} /></span>
        </Link></li>))}</ul>
    </div>
  );
}
