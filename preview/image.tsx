import type { ComponentProps } from "react";
/** Stand-in for next/image: a plain picture beside the page. */
export default function Image({ src, fill, preload, className, ...p }: Omit<ComponentProps<"img">, "src"> & { src: string; fill?: boolean; preload?: boolean }) {
  return <img {...p} src={src.replace(/^\//, "")} loading={preload ? "eager" : "lazy"} className={`${fill ? "absolute inset-0 size-full " : ""}${className ?? ""}`} />;
}
