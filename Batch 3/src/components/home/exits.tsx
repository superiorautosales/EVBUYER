"use client";
import { IconCar, IconClipboardCheck, IconCurrencyDollar, IconKey, type Icon } from "@tabler/icons-react";
import { site } from "@/config/site";
import type { PhotoKey } from "@/lib/photo";
import { SignIcon } from "../icons";
import { Photo } from "../photo";
import { useMotion, useSeen } from "./motion";

const exits: { t: string; p: string; photo: PhotoKey; icon: Icon; pos?: string }[] = [
  { t: "Offer", p: `Answer five short steps about your car. A buyer replies with one firm number within ${site.replyPromise}.`, photo: "model-3", icon: IconCurrencyDollar },
  { t: "Inspection", p: "By appointment. Tell us which days suit you and a buyer sets the time. We check the car against your answers and drive it with you.", photo: "inspect", icon: IconClipboardCheck, pos: "object-[45%_50%]" },
  { t: "Payment", p: "Sign with the licensed dealer buying your car. If there's a loan, we pay your lender and you get the rest.", photo: "hero", icon: IconKey, pos: "object-[76%_60%]" },
];

/** One road, three exits. The car drives the road when the section shows up. */
export function Exits() {
  const [ref, seen] = useSeen<HTMLOListElement>(false, 0.3), motion = useMotion();
  const gone = seen || !motion;
  return (
    <section><h2 className="sm:text-5xl">Three exits, start to paid</h2>
      <div aria-hidden="true" className="relative mt-10 hidden h-10 md:block">
        <div className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 overflow-hidden rounded-full bg-[linear-gradient(#36464a,#202c2f)] shadow-[inset_0_2px_6px_rgb(0_0_0/.5)]"><div className="absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fff_0_22px,transparent_22px_44px)] opacity-80" /><div className="absolute inset-y-0 left-0 bg-[linear-gradient(90deg,rgb(255_197_46/.12),rgb(255_197_46/.75))] transition-[width] duration-[3200ms] ease-in-out" style={{ width: gone ? "100%" : "0%" }} /></div>
        <span className="absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-exit text-on-exit shadow-[0_0_0_4px_var(--night),0_10px_24px_-6px_rgb(0_0_0/.6)] transition-[left] duration-[3200ms] ease-in-out" style={{ left: gone ? "calc(100% - 2.75rem)" : "0" }}><IconCar size={26} className="-scale-x-100" /></span>
      </div>
      <ol ref={ref} className="mt-6 grid gap-6 md:grid-cols-3">{exits.map((e, i) => (
        <li key={e.t} className="group relative isolate flex min-h-[25rem] flex-col justify-end overflow-hidden rounded-2xl text-white">
          <Photo name={e.photo} alt="" sizes="(min-width: 48rem) 30vw, 100vw" className={`-z-10 transition-transform duration-700 group-hover:scale-105 ${e.pos ?? ""}`} />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(4_12_10/.05)_20%,rgb(4_12_10/.94)_78%)]" />
          <span className="absolute left-5 top-5 rounded-md bg-exit px-3.5 py-1 font-sign text-lg font-extrabold text-on-exit shadow-lg">Exit {i + 1}</span>
          <div className="p-5 sm:p-6"><SignIcon icon={e.icon} /><h3 className="mt-3 text-3xl">{e.t}</h3><p className="mt-2 text-white/90">{e.p}</p></div>
        </li>
      ))}</ol>
    </section>
  );
}
