/** Stand-ins for Next.js links and routing, so the real screens run inside one HTML file. */
import { useSyncExternalStore, type ComponentProps } from "react";
let path = "/"; const subs = new Set<() => void>(); let tick = 0;
const slug = (p: string) => (p === "/" ? "home" : p.slice(1).replace(/\//g, "--"));
const unslug = (h: string) => (!h || h === "home" ? "/" : "/" + h.replace(/--/g, "/"));
export const bump = () => { tick++; subs.forEach((f) => f()); };
export function go(to: string) { path = to; const h = "#" + slug(to.split("?")[0]); if (location.hash !== h) history.pushState(null, "", h); bump(); window.scrollTo({ top: 0 }); }
addEventListener("hashchange", () => { const p = unslug(location.hash.slice(1)); if (p !== path.split("?")[0]) { path = p; bump(); window.scrollTo({ top: 0 }); } });
addEventListener("popstate", () => { path = unslug(location.hash.slice(1)); bump(); });
path = unslug(location.hash.slice(1));
export const usePath = () => { useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => tick); return path; };
export const usePathname = () => usePath().split("?")[0];
export const useRouter = () => ({ push: go, refresh: bump });
export default function Link({ href, ...p }: ComponentProps<"a">) {
  return <a {...p} href={"#" + slug(String(href).split("?")[0])} onClick={(e) => { p.onClick?.(e); if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(String(href)); }} />;
}
