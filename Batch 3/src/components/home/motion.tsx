"use client";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const EVENT = "ev-motion";
const read = () => document.documentElement.dataset.motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const listen = (f: () => void) => {
  const q = matchMedia("(prefers-reduced-motion: reduce)");
  addEventListener(EVENT, f); q.addEventListener("change", f);
  return () => { removeEventListener(EVENT, f); q.removeEventListener("change", f); };
};
/** False when the visitor paused motion here or turned it off on their device. */
export const useMotion = () => useSyncExternalStore(listen, read, () => false);

/** Turns true once the element is on screen. With watch, it follows the element in and out. */
export function useSeen<T extends Element>(watch = false, threshold = 0.35) {
  const ref = useRef<T>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); if (!watch) io.disconnect(); } else if (watch) setSeen(false); }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [watch, threshold]);
  return [ref, seen] as const;
}

export function MotionToggle({ className }: { className?: string }) {
  const on = useMotion();
  return (
    <button type="button" className={`glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-base font-semibold text-white motion-reduce:hidden ${className ?? ""}`}
      onClick={() => { document.documentElement.dataset.motion = on ? "off" : "on"; dispatchEvent(new Event(EVENT)); }}>
      {on ? <IconPlayerPause aria-hidden="true" size={18} /> : <IconPlayerPlay aria-hidden="true" size={18} />}{on ? "Pause motion" : "Play motion"}
    </button>
  );
}
