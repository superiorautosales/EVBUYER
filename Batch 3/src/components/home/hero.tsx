import { IconCalendarEvent, IconRepeat, IconShieldCheck, IconSteeringWheel, type Icon } from "@tabler/icons-react";
import { site } from "@/config/site";
import { Photo } from "../photo";
import { VinStart } from "../vin-start";
import { MotionToggle } from "./motion";

/** The map's freeway lines, painted on the pavement. One of them takes the exit. Same 1536 x 864 frame as the picture. */
function Traffic() {
  const through = "M-40 716C330 690 760 690 1580 792", exit = "M-40 736C300 706 560 690 742 668C834 657 905 640 968 622";
  return (
    <svg aria-hidden="true" viewBox="0 0 1536 864" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 size-full mix-blend-screen">
      <defs><filter id="wide" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="16" /></filter><linearGradient id="fade"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" /><stop offset="1" stopColor="#fff" /></linearGradient><linearGradient id="fade2"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" /><stop offset=".56" stopColor="#fff" /><stop offset=".66" stopColor="#fff" stopOpacity="0" /></linearGradient><mask id="in2"><rect x="-40" width="1620" height="864" fill="url(#fade2)" /></mask><mask id="in"><rect x="-40" width="1620" height="864" fill="url(#fade)" /></mask></defs>
      <g fill="none" strokeLinecap="round">
        {[through, exit].map((d, i) => <g key={d} mask={i ? "url(#in2)" : "url(#in)"} stroke={i ? "#ffc52e" : "#ffb03a"}><path d={d} strokeWidth="26" strokeOpacity=".07" /><path d={d} strokeWidth="13" strokeOpacity=".13" /><path d={d} strokeWidth="6" strokeOpacity=".3" /><path d={d} strokeWidth="2.4" stroke="#ffe2a0" /></g>)}
        <path mask="url(#in)" d={through} stroke="#fff6de" strokeWidth="5" strokeDasharray="34 190" style={{ ["--to" as string]: "-448", animation: "flow 3.4s linear infinite" }} />
        <path mask="url(#in2)" d={exit} stroke="#fff" strokeWidth="5.5" strokeDasharray="42 260" style={{ ["--to" as string]: "-604", animation: "flow 4.6s linear infinite" }} />
      </g>
      <ellipse cx="1240" cy="497" rx="95" ry="20" fill="#fff1cf" opacity=".6" filter="url(#wide)" style={{ animation: "glow 5s ease-in-out infinite" }} />
      <ellipse cx="1225" cy="568" rx="60" ry="16" fill="#ff9a2e" opacity=".55" filter="url(#wide)" style={{ animation: "glow 1.6s ease-in-out infinite" }} />
    </svg>
  );
}

const facts: [Icon, string][] = [
  [IconSteeringWheel, "We price FSD and Enhanced Autopilot"], [IconRepeat, "Counter any offer online"], [IconCalendarEvent, `Offers stay open ${site.offerDays} days`], [IconShieldCheck, "Licensed California dealers"],
];

export function Hero() {
  return (
    <section className="night relative isolate overflow-hidden">
      <div className="absolute inset-x-0 -top-24 -z-10 h-[31rem] overflow-hidden lg:top-0 lg:h-full">
        <div className="absolute inset-0 origin-[78%_60%]" style={{ animation: "push 16s ease-out both" }}>
          <Photo name="hero" priority className="object-right" />
          <Traffic />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_17_14/.25)_0%,transparent_30%,transparent_52%,#06110e_97%)] lg:bg-[linear-gradient(90deg,rgb(4_12_10/.88)_0%,rgb(4_12_10/.62)_34%,transparent_60%),linear-gradient(0deg,rgb(4_12_10/.85)_0%,transparent_26%)]" />
      </div>
      <div className="wrap flex flex-col pt-[17.5rem] lg:min-h-[min(calc(100svh-4.25rem),54rem)] lg:justify-center lg:pb-32 lg:pt-14">
        <div className="max-w-[39rem]">
          <h1 className="whitespace-nowrap text-[clamp(2.1rem,1rem+4.7vw,5rem)] text-white [text-shadow:0_2px_30px_rgb(0_0_0/.55)]">Sell your Tesla.<br />Take the next exit.</h1>
          <p className="mt-3 max-w-[34rem] text-lg leading-snug text-white/90 sm:text-xl lg:mt-6">Get a real offer from Southern California dealers. Counter it from your phone.</p>
          <div className="beam mt-5 rounded-[18px] lg:mt-9"><div className="sign sweep"><div className="face p-4 sm:p-6"><VinStart /></div></div></div>
        </div>
      </div>
      <div className="wrap relative mt-8 flex flex-wrap items-center gap-x-9 gap-y-3 pb-9 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:pb-7">
        <ul className="grid gap-x-9 gap-y-3 sm:grid-cols-2 lg:flex lg:flex-wrap">
          {facts.map(([I, t]) => <li key={t} className="flex items-center gap-2.5 font-semibold text-white"><I aria-hidden="true" size={24} stroke={1.7} className="shrink-0 text-exit" />{t}</li>)}
        </ul>
        <MotionToggle className="lg:absolute lg:-top-14 lg:right-[clamp(1rem,4vw,2.5rem)]" />
      </div>
    </section>
  );
}
